"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSocket } from "@/hooks/useSocket";

type Participant = {
  socketId: string;
  displayName: string;
};

type RemoteStreams = Record<string, MediaStream>;

type SignalResponse = {
  success: boolean;
  error?: string;
};

export function useWebRTC() {
  const { socket, isConnected } = useSocket();

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<RemoteStreams>({});
  const [mediaError, setMediaError] = useState("");

  const peerConnections = useRef(new Map<string, RTCPeerConnection>());
  const peerCreationPromises = useRef(
    new Map<string, Promise<RTCPeerConnection>>()
  );
  const pendingCandidates = useRef(
    new Map<string, RTCIceCandidateInit[]>()
  );
  const remoteStreamRefs = useRef(new Map<string, MediaStream>());
  const makingOffer = useRef(new Set<string>());
  const offerOperations = useRef(new Map<string, Promise<void>>());
  const handlingOffer = useRef(new Set<string>());
  const lifecycleGeneration = useRef(0);
  const localStreamRef = useRef<MediaStream | null>(null);
  const mediaPromise = useRef<Promise<MediaStream> | null>(null);
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const getLocalStream = useCallback(async () => {
    if (localStreamRef.current) {
      return localStreamRef.current;
    }

    if (!mediaPromise.current) {
      const generation = lifecycleGeneration.current;
      const request = navigator.mediaDevices
        .getUserMedia({
          video: true,
          audio: true,
        })
        .then((stream) => {
          if (generation !== lifecycleGeneration.current) {
            stream.getTracks().forEach((track) => track.stop());
            throw new Error("Media request completed after leaving the meeting.");
          }

          console.info("[WebRTC] Local media acquired", {
            videoTracks: stream.getVideoTracks().map((track) => ({
              id: track.id,
              enabled: track.enabled,
              readyState: track.readyState,
            })),
            audioTracks: stream.getAudioTracks().map((track) => ({
              id: track.id,
              enabled: track.enabled,
              readyState: track.readyState,
            })),
          });
          localStreamRef.current = stream;
          setLocalStream(stream);
          setMediaError("");
          return stream;
        })
        .catch((error: unknown) => {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to access camera and microphone.";
          if (generation === lifecycleGeneration.current) {
            mediaPromise.current = null;
            setMediaError(message);
          }
          console.error("[WebRTC] Unable to acquire local media:", error);
          throw error;
        });
      mediaPromise.current = request;
    }

    return mediaPromise.current;
  }, []);

  const createPeerConnection = useCallback(
    async (targetSocketId: string) => {
      const currentPeer = peerConnections.current.get(targetSocketId);
      if (currentPeer && currentPeer.signalingState !== "closed") {
        return currentPeer;
      }

      const pendingCreation =
        peerCreationPromises.current.get(targetSocketId);
      if (pendingCreation) {
        return pendingCreation;
      }

      const generation = lifecycleGeneration.current;
      const creation = (async () => {
        const stream = await getLocalStream();

        if (generation !== lifecycleGeneration.current) {
          throw new Error("Peer creation cancelled after leaving the meeting.");
        }

        const peer = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });
        peerConnections.current.set(targetSocketId, peer);

        // Keep microphone audio from the camera stream, but send the
        // screen track instead of the camera track while screen sharing.
        const outgoingVideoTrack =
          screenStreamRef.current?.getVideoTracks()[0] ??
          stream.getVideoTracks()[0];

        const outgoingTracks = [
          ...stream.getAudioTracks(),
          ...(outgoingVideoTrack ? [outgoingVideoTrack] : []),
        ];

        const outgoingStream =
          outgoingVideoTrack === stream.getVideoTracks()[0]
            ? stream
            : new MediaStream(outgoingTracks);

        outgoingTracks.forEach((track) => {
          console.info("[WebRTC] Adding local track", {
            targetSocketId,
            kind: track.kind,
            enabled: track.enabled,
            readyState: track.readyState,
            screenSharing: Boolean(screenStreamRef.current),
          });
          peer.addTrack(track, outgoingStream);
        });

        peer.onicecandidate = (event) => {
          if (!event.candidate) {
            console.info("[WebRTC] ICE gathering completed", {
              targetSocketId,
            });
            return;
          }

          const candidate = event.candidate.toJSON();
          console.debug("[WebRTC] Sending ICE candidate", {
            targetSocketId,
            candidateType: event.candidate.type,
            protocol: event.candidate.protocol,
          });
          socket.emit(
            "webrtc:ice-candidate",
            { targetSocketId, candidate },
            (response: SignalResponse) => {
              if (!response.success) {
                console.error(
                  "[WebRTC] ICE candidate was not delivered:",
                  response.error
                );
              }
            }
          );
        };

        peer.ontrack = (event) => {
          let remoteStream = event.streams[0];
          if (!remoteStream) {
            remoteStream =
              remoteStreamRefs.current.get(targetSocketId) ??
              new MediaStream();
            if (
              !remoteStream
                .getTracks()
                .some((track) => track.id === event.track.id)
            ) {
              remoteStream.addTrack(event.track);
            }
          }

          remoteStreamRefs.current.set(targetSocketId, remoteStream);
          console.info("[WebRTC] Remote track received", {
            targetSocketId,
            kind: event.track.kind,
            enabled: event.track.enabled,
            readyState: event.track.readyState,
            streamTracks: remoteStream.getTracks().map((track) => ({
              kind: track.kind,
              enabled: track.enabled,
              readyState: track.readyState,
            })),
          });
          setRemoteStreams((previous) => ({
            ...previous,
            [targetSocketId]: remoteStream,
          }));
        };

        peer.onconnectionstatechange = () => {
          console.info("[WebRTC] Peer connection state", {
            targetSocketId,
            connectionState: peer.connectionState,
            signalingState: peer.signalingState,
            iceConnectionState: peer.iceConnectionState,
          });
          if (
            peer.connectionState === "failed" ||
            peer.connectionState === "disconnected"
          ) {
            console.warn("[WebRTC] Peer connection needs attention", {
              targetSocketId,
              connectionState: peer.connectionState,
            });
          }
        };

        peer.oniceconnectionstatechange = () => {
          console.info("[WebRTC] ICE connection state", {
            targetSocketId,
            iceConnectionState: peer.iceConnectionState,
          });
        };

        console.info("[WebRTC] Peer connection created", {
          targetSocketId,
          localTrackCount: stream.getTracks().length,
        });
        return peer;
      })();

      peerCreationPromises.current.set(targetSocketId, creation);
      try {
        return await creation;
      } finally {
        if (peerCreationPromises.current.get(targetSocketId) === creation) {
          peerCreationPromises.current.delete(targetSocketId);
        }
      }
    },
    [getLocalStream, socket]
  );

  const processPendingCandidates = useCallback(
    async (targetSocketId: string, peer: RTCPeerConnection) => {
      const candidates =
        pendingCandidates.current.get(targetSocketId) ?? [];

      while (candidates.length > 0) {
        const candidate = candidates.shift();
        if (!candidate) continue;

        try {
          await peer.addIceCandidate(new RTCIceCandidate(candidate));
          console.debug("[WebRTC] Queued ICE candidate applied", {
            targetSocketId,
            sdpMid: candidate.sdpMid,
          });
        } catch (error) {
          console.error("[WebRTC] Unable to apply queued ICE candidate:", {
            targetSocketId,
            error,
          });
        }
      }

      pendingCandidates.current.delete(targetSocketId);
    },
    []
  );

  const initiateOffer = useCallback(
    async (targetSocketId: string) => {
      if (
        targetSocketId === socket.id ||
        makingOffer.current.has(targetSocketId)
      ) {
        return;
      }

      const existingPeer = peerConnections.current.get(targetSocketId);
      if (existingPeer?.localDescription?.type === "offer") {
        return;
      }

      makingOffer.current.add(targetSocketId);
      const operation = (async () => {
        try {
          const peer = await createPeerConnection(targetSocketId);
          if (peer.signalingState !== "stable") {
            console.info("[WebRTC] Offer skipped; peer is not stable", {
              targetSocketId,
              signalingState: peer.signalingState,
            });
            return;
          }

          const offer = await peer.createOffer();
          await peer.setLocalDescription(offer);
          console.info("[WebRTC] Sending offer", {
            targetSocketId,
            signalingState: peer.signalingState,
            hasVideoTrack: peer.getSenders().some(
              (sender) => sender.track?.kind === "video"
            ),
          });
          socket.emit(
            "webrtc:offer",
            { targetSocketId, offer: peer.localDescription },
            (response: SignalResponse) => {
              if (!response.success) {
                console.error("[WebRTC] Offer was not delivered:", {
                  targetSocketId,
                  error: response.error,
                });
              }
            }
          );
        } catch (error) {
          console.error("[WebRTC] Unable to create/send offer:", {
            targetSocketId,
            error,
          });
        } finally {
          makingOffer.current.delete(targetSocketId);
        }
      })();
      offerOperations.current.set(targetSocketId, operation);
      try {
        await operation;
      } finally {
        if (offerOperations.current.get(targetSocketId) === operation) {
          offerOperations.current.delete(targetSocketId);
        }
      }
    },
    [createPeerConnection, socket]
  );

  const startCall = useCallback(async () => {
    try {
      const stream = await getLocalStream();
      if (
        stream.getVideoTracks().length === 0 ||
        stream.getAudioTracks().length === 0
      ) {
        console.error("[WebRTC] Local media is missing a requested track", {
          hasVideo: stream.getVideoTracks().length > 0,
          hasAudio: stream.getAudioTracks().length > 0,
        });
      }
    } catch (error) {
      console.error("[WebRTC] Unable to start meeting media:", error);
    }
  }, [getLocalStream]);

  useEffect(() => {
    const handleParticipantJoined = (participant: Participant) => {
      console.info("[WebRTC] Existing participant received join event", {
        socketId: participant.socketId,
        displayName: participant.displayName,
      });
      void initiateOffer(participant.socketId);
    };

    const handleOffer = async ({
      senderSocketId,
      offer,
    }: {
      senderSocketId: string;
      offer: RTCSessionDescriptionInit;
    }) => {
      console.info("[WebRTC] Offer received", { senderSocketId });
      if (handlingOffer.current.has(senderSocketId)) {
        console.warn("[WebRTC] Duplicate offer ignored", { senderSocketId });
        return;
      }

      handlingOffer.current.add(senderSocketId);
      try {
        const peer = await createPeerConnection(senderSocketId);
        if (makingOffer.current.has(senderSocketId)) {
          await offerOperations.current.get(senderSocketId);
        }

        const collision = peer.signalingState !== "stable";
        const polite =
          typeof socket.id === "string" &&
          socket.id.localeCompare(senderSocketId) > 0;

        if (collision && !polite) {
          console.warn("[WebRTC] Offer collision ignored by impolite peer", {
            senderSocketId,
            signalingState: peer.signalingState,
          });
          return;
        }

        if (peer.signalingState === "have-local-offer") {
          console.warn("[WebRTC] Rolling back local offer after collision", {
            senderSocketId,
          });
          await peer.setLocalDescription({ type: "rollback" });
        } else if (collision) {
          console.warn("[WebRTC] Offer ignored; peer cannot accept it now", {
            senderSocketId,
            signalingState: peer.signalingState,
          });
          return;
        }

        await peer.setRemoteDescription(new RTCSessionDescription(offer));
        await processPendingCandidates(senderSocketId, peer);

        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        console.info("[WebRTC] Sending answer", {
          targetSocketId: senderSocketId,
          signalingState: peer.signalingState,
          hasVideoTrack: peer.getSenders().some(
            (sender) => sender.track?.kind === "video"
          ),
        });
        socket.emit(
          "webrtc:answer",
          { targetSocketId: senderSocketId, answer: peer.localDescription },
          (response: SignalResponse) => {
            if (!response.success) {
              console.error("[WebRTC] Answer was not delivered:", {
                targetSocketId: senderSocketId,
                error: response.error,
              });
            }
          }
        );
      } catch (error) {
        console.error("[WebRTC] Error handling offer:", {
          senderSocketId,
          error,
        });
      } finally {
        handlingOffer.current.delete(senderSocketId);
      }
    };

    const handleAnswer = async ({
      senderSocketId,
      answer,
    }: {
      senderSocketId: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      console.info("[WebRTC] Answer received", { senderSocketId });
      try {
        const peer = peerConnections.current.get(senderSocketId);
        if (!peer || peer.signalingState !== "have-local-offer") {
          console.warn("[WebRTC] Answer ignored; no matching local offer", {
            senderSocketId,
            signalingState: peer?.signalingState,
          });
          return;
        }

        await peer.setRemoteDescription(new RTCSessionDescription(answer));
        await processPendingCandidates(senderSocketId, peer);
      } catch (error) {
        console.error("[WebRTC] Error handling answer:", {
          senderSocketId,
          error,
        });
      }
    };

    const handleIceCandidate = async ({
      senderSocketId,
      candidate,
    }: {
      senderSocketId: string;
      candidate: RTCIceCandidateInit;
    }) => {
      console.debug("[WebRTC] ICE candidate received", {
        senderSocketId,
        sdpMid: candidate.sdpMid,
        sdpMLineIndex: candidate.sdpMLineIndex,
      });
      try {
        const peer = peerConnections.current.get(senderSocketId);
        if (!peer || !peer.remoteDescription) {
          const pending =
            pendingCandidates.current.get(senderSocketId) ?? [];
          pending.push(candidate);
          pendingCandidates.current.set(senderSocketId, pending);
          return;
        }

        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("[WebRTC] Error adding ICE candidate:", {
          senderSocketId,
          error,
        });
      }
    };

    const handleParticipantLeft = ({ socketId }: Participant) => {
      console.info("[WebRTC] Participant left; closing peer", { socketId });
      peerConnections.current.get(socketId)?.close();
      peerConnections.current.delete(socketId);
      peerCreationPromises.current.delete(socketId);
      pendingCandidates.current.delete(socketId);
      remoteStreamRefs.current.delete(socketId);
      makingOffer.current.delete(socketId);
      offerOperations.current.delete(socketId);
      handlingOffer.current.delete(socketId);
      setRemoteStreams((previous) => {
        const updated = { ...previous };
        delete updated[socketId];
        return updated;
      });
    };

    socket.on("participant:joined", handleParticipantJoined);
    socket.on("webrtc:offer", handleOffer);
    socket.on("webrtc:answer", handleAnswer);
    socket.on("webrtc:ice-candidate", handleIceCandidate);
    socket.on("participant:left", handleParticipantLeft);

    return () => {
      socket.off("participant:joined", handleParticipantJoined);
      socket.off("webrtc:offer", handleOffer);
      socket.off("webrtc:answer", handleAnswer);
      socket.off("webrtc:ice-candidate", handleIceCandidate);
      socket.off("participant:left", handleParticipantLeft);
    };
  }, [
    socket,
    createPeerConnection,
    initiateOffer,
    processPendingCandidates,
  ]);

  // Toggle microphone
const toggleMicrophone = useCallback(() => {
  const stream = localStreamRef.current;

  if (!stream) return;

  const audioTracks = stream.getAudioTracks();

  if (audioTracks.length === 0) return;

  const nextState = !audioTracks[0].enabled;

  audioTracks.forEach((track) => {
    track.enabled = nextState;
  });

  setIsMicrophoneEnabled(nextState);
}, []);

// Toggle camera
const toggleCamera = useCallback(() => {
  const stream = localStreamRef.current;

  if (!stream) return;

  const videoTracks = stream.getVideoTracks();

  if (videoTracks.length === 0) return;

  const nextState = !videoTracks[0].enabled;

  videoTracks.forEach((track) => {
    track.enabled = nextState;
  });

  setIsCameraEnabled(nextState);
}, []);

  const stopScreenSharing = useCallback(async () => {
    const cameraStream = localStreamRef.current;
    const screenStream = screenStreamRef.current;

    if (!screenStream) {
      setIsScreenSharing(false);
      return;
    }

    const cameraTrack = cameraStream?.getVideoTracks()[0];

    // Clear the ref first so the screen track's onended handler cannot
    // trigger a second stop operation when we stop the track below.
    screenStreamRef.current = null;

    try {
      if (cameraTrack) {
        const replacements = Array.from(
          peerConnections.current.values()
        ).map(async (peer) => {
          const videoSender = peer
            .getSenders()
            .find((sender) => sender.track?.kind === "video");

          if (videoSender) {
            await videoSender.replaceTrack(cameraTrack);
          }
        });

        await Promise.all(replacements);
      }

      // Stop the screen capture only after the camera has been restored.
      screenStream.getTracks().forEach((track) => track.stop());

      if (cameraStream) {
        setLocalStream(cameraStream);
      }

      setIsScreenSharing(false);
      console.info("[WebRTC] Screen sharing stopped; camera track restored.");
    } catch (error) {
      console.error("[WebRTC] Failed to restore camera after screen sharing:", error);

      // Even if a peer replacement fails, stop the captured screen and
      // restore the local preview. The failed peer may need renegotiation.
      screenStream.getTracks().forEach((track) => track.stop());

      if (cameraStream) {
        setLocalStream(cameraStream);
      }

      setIsScreenSharing(false);
      setMediaError(
        "Screen sharing stopped, but the camera could not be restored for every participant."
      );
    }
  }, []);

  const startScreenSharing = useCallback(async () => {
    if (!localStreamRef.current) {
      throw new Error("Join the meeting before sharing your screen.");
    }

    if (screenStreamRef.current) {
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      throw new Error("Screen sharing is not supported by this browser.");
    }

    let screenStream: MediaStream | null = null;

    try {
      screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      const screenTrack = screenStream.getVideoTracks()[0];
      const cameraStream = localStreamRef.current;
      const cameraTrack = cameraStream?.getVideoTracks()[0];

      if (!screenTrack || !cameraStream) {
        screenStream.getTracks().forEach((track) => track.stop());
        throw new Error("Unable to access the screen-sharing video track.");
      }

      // Replace the outgoing camera track for every connected participant.
      const replacements = Array.from(
        peerConnections.current.values()
      ).map(async (peer) => {
        const videoSender = peer
          .getSenders()
          .find((sender) => sender.track?.kind === "video");

        if (videoSender) {
          await videoSender.replaceTrack(screenTrack);
        } else {
          // A peer created without a video sender can still receive the
          // screen track. The associated stream also carries microphone audio.
          const outgoingStream = new MediaStream([
            screenTrack,
            ...cameraStream.getAudioTracks(),
          ]);
          peer.addTrack(screenTrack, outgoingStream);
        }
      });

      await Promise.all(replacements);

      screenStreamRef.current = screenStream;

      // Show the shared screen locally while retaining the microphone track.
      setLocalStream(
        new MediaStream([
          screenTrack,
          ...cameraStream.getAudioTracks(),
        ])
      );
      setIsScreenSharing(true);
      setMediaError("");

      // The browser's native "Stop sharing" control fires this event.
      screenTrack.onended = () => {
        void stopScreenSharing();
      };

      console.info("[WebRTC] Screen sharing started.", {
        peerCount: peerConnections.current.size,
        screenTrackState: screenTrack.readyState,
      });
    } catch (error) {
      if (screenStream && screenStreamRef.current !== screenStream) {
        screenStream.getTracks().forEach((track) => track.stop());
      }

      console.error("[WebRTC] Unable to start screen sharing:", error);
      throw error;
    }
  }, [stopScreenSharing]);

  const cleanupCallResources = useCallback(() => {
    lifecycleGeneration.current++;
    peerConnections.current.forEach((peer) => peer.close());
    peerConnections.current.clear();
    peerCreationPromises.current.clear();
    pendingCandidates.current.clear();
    remoteStreamRefs.current.clear();
    makingOffer.current.clear();
    offerOperations.current.clear();
    handlingOffer.current.clear();

    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current = null;

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    mediaPromise.current = null;
  }, []);

  const leaveCall = useCallback(() => {
    setIsMicrophoneEnabled(true);
    setIsCameraEnabled(true);
    setIsScreenSharing(false);
    cleanupCallResources();
    setLocalStream(null);
    setRemoteStreams({});
    setMediaError("");
  }, [cleanupCallResources]);

  useEffect(() => {
    return cleanupCallResources;
  }, [cleanupCallResources]);

  return {
    socket,
    isConnected,
    localStream,
    remoteStreams,
    mediaError,
    startCall,
    leaveCall,
    toggleCamera,
    toggleMicrophone,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenSharing,
    startScreenSharing,
    stopScreenSharing,
  };
}
