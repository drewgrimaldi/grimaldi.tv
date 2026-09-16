import React, { useState, useEffect, useRef } from 'react';
import { Tv, Play, Square, Settings as SettingsIcon, Upload, Check, Info, StickyNote } from 'lucide-react';
import { base44, supabase } from '@/api/base44Client';

const SCENES = [
  { id: 'starting-soon', label: 'Starting Soon', type: 'file' },
  { id: 'cam-only', label: 'Main Screen', type: 'cam' },
  { id: 'screen-cam', label: 'Main Screen + Guest', type: 'screen-cam' },
  { id: 'screen-only', label: 'Video Only', type: 'screen' },
  { id: 'podcast-logo', label: 'Podcast Logo Slide', type: 'file' },
  { id: 'featuring-slide', label: 'Featuring Slide', type: 'file' },
  { id: 'intro-video', label: 'Intro Video', type: 'file' },
  { id: 'end-slide', label: 'End Slide', type: 'file' },
];

const LOGO_B64 = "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";

export default function Live() {
  const [settings, setSettings] = useState({
    whipUrl: '',
    sponsorCode: 'PROMO CODE: GRIM',
    sponsorActive: false,
    youtubeKey: '',
    rumbleRtmpUrl: '',
    rumbleKey: '',
    liveInputId: '',
  });

  const [currentScene, setCurrentScene] = useState('starting-soon');
  const [isLive, setIsLive] = useState(false);
  const [statusText, setStatusText] = useState('Not live');
  const [fileObjectUrls, setFileObjectUrls] = useState({});
  const [prepareStatus, setPrepareStatus] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('');
  const [isPreparing, setIsPreparing] = useState(false);
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [notesError, setNotesError] = useState(null);
  const [audioStatus, setAudioStatus] = useState({ mic: 'Not connected', desktop: 'Not connected' });
  const [levels, setLevels] = useState({ mic: 0, desktop: 0 });
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedAudioDevice, setSelectedAudioDevice] = useState(() => {
    return localStorage.getItem('grimaldi_studio_selected_audio_device') || '';
  });
  const [selectedDesktopDevice, setSelectedDesktopDevice] = useState(() => {
    return localStorage.getItem('grimaldi_studio_selected_desktop_device') || 'screenshare';
  });

  const canvasRef = useRef(null);
  const pcRef = useRef(null);
  const webcamStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const micStreamRef = useRef(null);
  const desktopAudioStreamRef = useRef(null);

  const webcamVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const mediaVideoRef = useRef(null);
  const mediaImageRef = useRef(null);

  const audioCtxRef = useRef(null);
  const mixedDestinationRef = useRef(null);
  const micSourceNodeRef = useRef(null);
  const desktopSourceNodeRef = useRef(null);
  const micAnalyserRef = useRef(null);
  const desktopAnalyserRef = useRef(null);
  const micDataRef = useRef(null);
  const desktopDataRef = useRef(null);
  const logoImgRef = useRef(null);
  const bannerImgRef = useRef(null);
  const startingSoonImgRef = useRef(null);
  const podcastLogoSlideImgRef = useRef(null);
  const featuringSlideImgRef = useRef(null);
  const endSlideImgRef = useRef(null);
  const introVideoRef = useRef(null);

  useEffect(() => {
    webcamVideoRef.current = document.createElement('video');
    webcamVideoRef.current.muted = true;
    webcamVideoRef.current.playsInline = true;

    screenVideoRef.current = document.createElement('video');
    screenVideoRef.current.muted = true;
    screenVideoRef.current.playsInline = true;

    mediaVideoRef.current = document.createElement('video');
    mediaVideoRef.current.muted = true;
    mediaVideoRef.current.playsInline = true;
    mediaVideoRef.current.loop = true;

    mediaImageRef.current = new Image();
    logoImgRef.current = new Image();
    logoImgRef.current.src = '/drew-grimaldi-podcast-logo.jpg';
    bannerImgRef.current = new Image();
    bannerImgRef.current.src = '/drew-grimaldi-podcast-banner.jpg';
    startingSoonImgRef.current = new Image();
    startingSoonImgRef.current.src = '/starting-soon-default.jpg';

    podcastLogoSlideImgRef.current = new Image();
    podcastLogoSlideImgRef.current.src = '/podcast-logo-slide.png';

    featuringSlideImgRef.current = new Image();
    featuringSlideImgRef.current.src = '/featuring-slide.png';

    endSlideImgRef.current = new Image();
    endSlideImgRef.current.src = '/end-slide.png';

    introVideoRef.current = document.createElement('video');
    introVideoRef.current.src = '/intro-video.mp4';
    introVideoRef.current.loop = true;
    introVideoRef.current.playsInline = true;

    const saved = localStorage.getItem('grimaldi_studio_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings({
          whipUrl: parsed.whipUrl || '',
          sponsorCode: parsed.sponsorCode || 'PROMO CODE: GRIM',
          sponsorActive: !!parsed.sponsorActive,
          youtubeKey: parsed.youtubeKey || '',
          rumbleRtmpUrl: parsed.rumbleRtmpUrl || '',
          rumbleKey: parsed.rumbleKey || '',
          liveInputId: parsed.liveInputId || '',
        });
        if (parsed.whipUrl) {
          setConnectionStatus('✓ Connected — ready to Go Live anytime.');
        }
      } catch (e) {
        console.error(e);
      }
    }

    return () => {
      stopAllStreams();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(e => console.error(e));
      }
    };
  }, []);

  const stopAllStreams = () => {
    if (webcamStreamRef.current) {
      webcamStreamRef.current.getTracks().forEach(t => t.stop());
      webcamStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(t => t.stop());
      screenStreamRef.current = null;
    }
    if (desktopAudioStreamRef.current) {
      desktopAudioStreamRef.current.getTracks().forEach(t => t.stop());
      desktopAudioStreamRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
  };

  const updateAudioMixer = async () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const audioCtx = audioCtxRef.current;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      if (!mixedDestinationRef.current) {
        mixedDestinationRef.current = audioCtx.createMediaStreamDestination();
      }

      // Connect/update Mic Track
      if (micStreamRef.current) {
        const micTrack = micStreamRef.current.getAudioTracks()[0];
        if (micTrack && micTrack.enabled) {
          if (micSourceNodeRef.current) {
            micSourceNodeRef.current.disconnect();
          }
          const mediaStream = new MediaStream([micTrack]);
          micSourceNodeRef.current = audioCtx.createMediaStreamSource(mediaStream);
          micSourceNodeRef.current.connect(mixedDestinationRef.current);
        }
      } else if (micSourceNodeRef.current) {
        micSourceNodeRef.current.disconnect();
        micSourceNodeRef.current = null;
      }

      // Connect/update Desktop Track
      let desktopTrack = null;
      if (selectedDesktopDevice === 'screenshare') {
        if (screenStreamRef.current) {
          desktopTrack = screenStreamRef.current.getAudioTracks()[0];
        }
      } else {
        if (desktopAudioStreamRef.current) {
          desktopTrack = desktopAudioStreamRef.current.getAudioTracks()[0];
        }
      }

      if (desktopTrack && desktopTrack.enabled) {
        if (desktopSourceNodeRef.current) {
          desktopSourceNodeRef.current.disconnect();
        }
        const mediaStream = new MediaStream([desktopTrack]);
        desktopSourceNodeRef.current = audioCtx.createMediaStreamSource(mediaStream);
        desktopSourceNodeRef.current.connect(mixedDestinationRef.current);

        // Connect to visual analyser so the audio meter bar moves
        if (selectedDesktopDevice === 'screenshare') {
          let analyser = desktopAnalyserRef.current;
          if (!analyser) {
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 512;
            desktopAnalyserRef.current = analyser;
            desktopDataRef.current = new Uint8Array(analyser.fftSize);
          }
          desktopSourceNodeRef.current.connect(analyser);
          setAudioStatus(prev => ({ ...prev, desktop: 'Connected' }));
        }
      } else if (desktopSourceNodeRef.current) {
        desktopSourceNodeRef.current.disconnect();
        desktopSourceNodeRef.current = null;
      }
    } catch (e) {
      console.warn('updateAudioMixer error', e);
    }
  };

  const updateSetting = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem('grimaldi_studio_settings', JSON.stringify(updated));
  };

  const STREAM_SETUP_WORKER_URL = "https://stream-setup-worker.drewgrimaldi.workers.dev";

  const handleSaveKeys = async () => {
    const youtubeKey = (settings.youtubeKey || '').trim();
    const rumbleRtmpUrl = (settings.rumbleRtmpUrl || '').trim();
    const rumbleKey = (settings.rumbleKey || '').trim();

    if (!youtubeKey && !rumbleKey) {
      setPrepareStatus('Add at least one stream key.');
      return;
    }

    setPrepareStatus('Saving...');
    setIsPreparing(true);
    try {
      const resp = await fetch(STREAM_SETUP_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtubeKey,
          rumbleRtmpUrl,
          rumbleKey,
          liveInputId: settings.liveInputId || undefined,
        }),
      });
      const data = await resp.json();
      if (!data.success) {
        setPrepareStatus('Error: ' + (data.error || 'unknown'));
        setIsPreparing(false);
        return;
      }

      const updated = {
        ...settings,
        whipUrl: data.whipUrl,
        liveInputId: data.liveInputId,
      };
      setSettings(updated);
      localStorage.setItem('grimaldi_studio_settings', JSON.stringify(updated));

      setPrepareStatus('Saved.');
      setConnectionStatus('✓ Connected — ready to Go Live anytime.');
    } catch (e) {
      setPrepareStatus('Error: ' + e.message);
    }
    setIsPreparing(false);
  };

  useEffect(() => {
    let animId;
    const updateLevels = () => {
      let micLvl = 0;
      let desktopLvl = 0;

      if (micAnalyserRef.current && micDataRef.current) {
        micAnalyserRef.current.getByteTimeDomainData(micDataRef.current);
        let sum = 0;
        for (let i = 0; i < micDataRef.current.length; i++) {
          const v = (micDataRef.current[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / micDataRef.current.length);
        micLvl = Math.min(100, Math.round(rms * 260));
      }

      if (desktopAnalyserRef.current && desktopDataRef.current) {
        desktopAnalyserRef.current.getByteTimeDomainData(desktopDataRef.current);
        let sum = 0;
        for (let i = 0; i < desktopDataRef.current.length; i++) {
          const v = (desktopDataRef.current[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / desktopDataRef.current.length);
        desktopLvl = Math.min(100, Math.round(rms * 260));
      }

      setLevels({ mic: micLvl, desktop: desktopLvl });
      animId = requestAnimationFrame(updateLevels);
    };

    animId = requestAnimationFrame(updateLevels);
    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  const makeAnalyser = (stream) => {
    if (!stream || !stream.getAudioTracks().length) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(e => console.error('AudioContext resume error', e));
    }
    const source = audioCtxRef.current.createMediaStreamSource(stream);
    const analyser = audioCtxRef.current.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    return analyser;
  };

  const loadNotes = async () => {
    setLoadingNotes(true);
    setNotesError(null);
    try {
      const data = await base44.entities.PodcastNote.list('-created_date', 100);
      setNotes(data || []);
    } catch (e) {
      console.error('notes load error', e);
      setNotesError(e.message);
    }
    setLoadingNotes(false);
  };

  const groupNotes = () => {
    const groups = {};
    notes.forEach(n => {
      const folder = n.folder || 'Undated';
      if (!groups[folder]) groups[folder] = [];
      groups[folder].push(n);
    });
    return groups;
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const updateAudioDevices = async () => {
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices) return;

      try {
        const tempStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        tempStream.getTracks().forEach(t => t.stop());
      } catch (err) {
        console.warn('Microphone permission prompt failed/denied:', err);
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter(d => d.kind === 'audioinput');
      setAudioDevices(audioInputs);
      
      const savedDevice = localStorage.getItem('grimaldi_studio_selected_audio_device');
      if (audioInputs.length) {
        if (savedDevice && audioInputs.some(d => d.deviceId === savedDevice)) {
          setSelectedAudioDevice(savedDevice);
        } else {
          setSelectedAudioDevice(audioInputs[0].deviceId);
        }
      }
    } catch (e) {
      console.error('Error enumerating audio devices:', e);
    }
  };

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
      updateAudioDevices();
      navigator.mediaDevices.addEventListener('devicechange', updateAudioDevices);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', updateAudioDevices);
      };
    }
  }, []);

  useEffect(() => {
    const resumeAudio = () => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(e => console.error(e));
      }
    };
    window.addEventListener('click', resumeAudio);
    window.addEventListener('touchstart', resumeAudio);
    return () => {
      window.removeEventListener('click', resumeAudio);
      window.removeEventListener('touchstart', resumeAudio);
    };
  }, []);

  useEffect(() => {
    if (!selectedAudioDevice) return;

    let active = true;

    const initAudio = async () => {
      try {
        if (micStreamRef.current) {
          micStreamRef.current.getTracks().forEach(t => t.stop());
          micStreamRef.current = null;
        }

        const constraints = {
          audio: { deviceId: selectedAudioDevice },
          video: false,
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!active) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        micStreamRef.current = stream;

        const analyser = makeAnalyser(stream);
        if (analyser) {
          micAnalyserRef.current = analyser;
          micDataRef.current = new Uint8Array(analyser.fftSize);
          setAudioStatus(prev => ({ ...prev, mic: 'Connected' }));
        }
      } catch (e) {
        console.error('Failed to initialize microphone monitor:', e);
        if (active) {
          setAudioStatus(prev => ({ ...prev, mic: 'Permission needed' }));
        }
      }
    };

    initAudio();

    return () => {
      active = false;
    };
  }, [selectedAudioDevice]);

  useEffect(() => {
    if (!selectedDesktopDevice || selectedDesktopDevice === 'screenshare') return;

    let active = true;

    const initDesktopAudio = async () => {
      try {
        if (desktopAudioStreamRef.current) {
          desktopAudioStreamRef.current.getTracks().forEach(t => t.stop());
          desktopAudioStreamRef.current = null;
        }

        const constraints = {
          audio: { deviceId: selectedDesktopDevice },
          video: false,
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (!active) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        desktopAudioStreamRef.current = stream;

        const analyser = makeAnalyser(stream);
        if (analyser) {
          desktopAnalyserRef.current = analyser;
          desktopDataRef.current = new Uint8Array(analyser.fftSize);
          setAudioStatus(prev => ({ ...prev, desktop: 'Connected' }));
        }
      } catch (e) {
        console.error('Failed to initialize desktop audio monitor:', e);
        if (active) {
          setAudioStatus(prev => ({ ...prev, desktop: 'Permission needed' }));
        }
      }
    };

    initDesktopAudio();

    return () => {
      active = false;
    };
  }, [selectedDesktopDevice]);

  const handleAudioDeviceChange = (deviceId) => {
    setSelectedAudioDevice(deviceId);
    localStorage.setItem('grimaldi_studio_selected_audio_device', deviceId);
  };

  const handleDesktopDeviceChange = (deviceId) => {
    setSelectedDesktopDevice(deviceId);
    localStorage.setItem('grimaldi_studio_selected_desktop_device', deviceId);
  };

  const handleTestAudio = async () => {
    if (selectedDesktopDevice !== 'screenshare') {
      return; // Hardware source is already active and monitored by useEffect
    }
    // Desktop Screen Share Test
    try {
      const constraints = {
        video: true,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          systemAudio: "include"
        }
      };
      const desktop = await navigator.mediaDevices.getDisplayMedia(constraints);
      if (desktop.getAudioTracks().length) {
        const analyser = makeAnalyser(desktop);
        if (analyser) {
          desktopAnalyserRef.current = analyser;
          desktopDataRef.current = new Uint8Array(analyser.fftSize);
          setAudioStatus(prev => ({ ...prev, desktop: 'Connected' }));
          
          // Reuse screen stream
          screenStreamRef.current = desktop;
          if (screenVideoRef.current) {
            screenVideoRef.current.srcObject = desktop;
            screenVideoRef.current.play().catch(err => console.error(err));
          }
        }
      } else {
        setAudioStatus(prev => ({ ...prev, desktop: 'No audio track (did you check "Share Audio"?)' }));
      }
    } catch (e) {
      setAudioStatus(prev => ({ ...prev, desktop: 'Permission denied' }));
      console.error('desktop audio test error', e);
    }
  };

  const getWebcam = async () => {
    if (!webcamStreamRef.current) {
      webcamStreamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: false,
      });
    }
    return webcamStreamRef.current;
  };

  const getScreen = async () => {
    if (!screenStreamRef.current) {
      const constraints = {
        video: true,
        audio: selectedDesktopDevice === 'screenshare' ? {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          systemAudio: "include"
        } : false
      };
      screenStreamRef.current = await navigator.mediaDevices.getDisplayMedia(constraints);
    }
    return screenStreamRef.current;
  };

  const getMic = async () => {
    if (!micStreamRef.current) {
      const constraints = {
        audio: selectedAudioDevice ? { deviceId: selectedAudioDevice } : true,
        video: false,
      };
      micStreamRef.current = await navigator.mediaDevices.getUserMedia(constraints);
    }
    return micStreamRef.current;
  };

  const selectScene = async (sceneId) => {
    setCurrentScene(sceneId);

    // Warm up webcam if needed
    if (sceneId === 'cam-only' || sceneId === 'screen-cam' || (webcamStreamRef.current && ['screen-only'].includes(sceneId))) {
      try {
        const stream = await getWebcam();
        if (webcamVideoRef.current && webcamVideoRef.current.srcObject !== stream) {
          webcamVideoRef.current.srcObject = stream;
          webcamVideoRef.current.play().catch(e => console.error(e));
        }
      } catch (e) {
        console.error(e);
      }
    }

    // Warm up screen share if needed
    if (sceneId === 'screen-cam' || sceneId === 'screen-only' || (screenStreamRef.current && ['cam-only'].includes(sceneId))) {
      try {
        const stream = await getScreen();
        if (screenVideoRef.current && screenVideoRef.current.srcObject !== stream) {
          screenVideoRef.current.srcObject = stream;
          screenVideoRef.current.play().catch(e => console.error(e));
        }
        await updateAudioMixer();
      } catch (e) {
        console.error(e);
      }
    }

    // Handle intro video playback
    if (introVideoRef.current) {
      if (sceneId === 'intro-video') {
        introVideoRef.current.currentTime = 0;
        introVideoRef.current.play().catch(e => console.error('intro-video play error', e));
      } else {
        introVideoRef.current.pause();
      }
    }

    // Handle custom uploaded media playback
    const sceneSlot = fileObjectUrls[sceneId];
    if (sceneSlot) {
      if (sceneSlot.isVideo) {
        if (mediaVideoRef.current) {
          mediaVideoRef.current.src = sceneSlot.url;
          mediaVideoRef.current.play().catch(e => console.error(e));
        }
      } else {
        if (mediaImageRef.current) {
          mediaImageRef.current.src = sceneSlot.url;
        }
      }
    }
  };

  const handleFileChange = (sceneId, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video');

    setFileObjectUrls(prev => ({
      ...prev,
      [sceneId]: { url, isVideo }
    }));
  };

  useEffect(() => {
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const drawBranding = () => {
      ctx.save();
      ctx.scale(W / 1920, H / 1080);
      const vW = 1920;
      const vH = 1080;

      ctx.fillStyle = '#000';
      ctx.fillRect(40, 36, 260, 46);
      ctx.fillStyle = '#fff';
      ctx.font = '600 24px Oswald';
      ctx.fillText('\u{1D54F}  @GRIMILLIONAIRE', 56, 67);

      if (settings.sponsorActive) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#1656c9';
        ctx.font = '30px Anton';
        ctx.fillText('MyPillow', vW - 40, 66);
        ctx.font = '600 16px Oswald';
        const code = settings.sponsorCode || 'PROMO CODE: GRIM';
        const codeWidth = ctx.measureText(code).width + 20;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(vW - 40 - codeWidth, 78, codeWidth, 26);
        ctx.fillStyle = '#fff';
        ctx.fillText(code, vW - 50, 96);
        ctx.textAlign = 'left';
      }

      const logoSize = 150;
      const barLeft = 40;
      const barBottom = vH - 40;
      if (logoImgRef.current && logoImgRef.current.complete && logoImgRef.current.naturalWidth) {
        ctx.drawImage(logoImgRef.current, barLeft, barBottom - logoSize, logoSize, logoSize);
      }

      const bannerX = barLeft + logoSize;
      if (bannerImgRef.current && bannerImgRef.current.complete && bannerImgRef.current.naturalWidth) {
        const imgW = bannerImgRef.current.naturalWidth;
        const imgH = bannerImgRef.current.naturalHeight;
        const drawH = logoSize;
        const drawW = imgW * (drawH / imgH);
        ctx.drawImage(bannerImgRef.current, bannerX, barBottom - drawH, drawW, drawH);
      }
      ctx.restore();
    };

    const drawCover = (source, alignY = 'center') => {
      const sw = source.videoWidth || source.naturalWidth || source.width;
      const sh = source.videoHeight || source.naturalHeight || source.height;
      if (!sw || !sh) return;
      const scale = Math.max(W / sw, H / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      let dy = (H - dh) / 2;
      if (alignY === 'top') {
        dy = 0;
      } else if (alignY === 'bottom') {
        dy = H - dh;
      }
      ctx.drawImage(source, (W - dw) / 2, dy, dw, dh);
    };

    const drawFrame = () => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);

      if (currentScene === 'cam-only') {
        if (webcamVideoRef.current && webcamVideoRef.current.readyState >= 2) {
          drawCover(webcamVideoRef.current);
        }
        drawBranding();
      } else if (currentScene === 'screen-only') {
        if (screenVideoRef.current && screenVideoRef.current.readyState >= 2) {
          drawCover(screenVideoRef.current);
        }
        drawBranding();
      } else if (currentScene === 'screen-cam') {
        // Draw Drew (webcam) on the left, Guest (screen share) on the right (split screen!)
        const targetW = W / 2 - 60; // 900
        const targetH = H - 200; // 880
        const py = 100;

        if (webcamVideoRef.current && webcamVideoRef.current.readyState >= 2) {
          const px = 40;
          ctx.fillStyle = '#1b1e23';
          ctx.fillRect(px - 10, py - 10, targetW + 20, targetH + 20);

          const sw = webcamVideoRef.current.videoWidth;
          const sh = webcamVideoRef.current.videoHeight;
          if (sw && sh) {
            const scale = Math.max(targetW / sw, targetH / sh);
            const dw = sw * scale;
            const dh = sh * scale;
            ctx.save();
            ctx.beginPath();
            ctx.rect(px, py, targetW, targetH);
            ctx.clip();
            ctx.drawImage(webcamVideoRef.current, px + (targetW - dw) / 2, py + (targetH - dh) / 2, dw, dh);
            ctx.restore();
          }
        }
        if (screenVideoRef.current && screenVideoRef.current.readyState >= 2) {
          const px = W / 2 + 20; // 980
          ctx.fillStyle = '#1b1e23';
          ctx.fillRect(px - 10, py - 10, targetW + 20, targetH + 20);

          const sw = screenVideoRef.current.videoWidth;
          const sh = screenVideoRef.current.videoHeight;
          if (sw && sh) {
            const scale = Math.max(targetW / sw, targetH / sh);
            const dw = sw * scale;
            const dh = sh * scale;
            ctx.save();
            ctx.beginPath();
            ctx.rect(px, py, targetW, targetH);
            ctx.clip();
            ctx.drawImage(screenVideoRef.current, px + (targetW - dw) / 2, py + (targetH - dh) / 2, dw, dh);
            ctx.restore();
          }
        }
        drawBranding();
      } else if (currentScene === 'starting-soon') {
        const sceneSlot = fileObjectUrls['starting-soon'];
        if (sceneSlot && !sceneSlot.isVideo) {
          if (mediaImageRef.current && mediaImageRef.current.complete) drawCover(mediaImageRef.current, 'top');
        } else if (startingSoonImgRef.current && startingSoonImgRef.current.complete) {
          drawCover(startingSoonImgRef.current, 'top');
        }
      } else if (currentScene === 'podcast-logo') {
        const sceneSlot = fileObjectUrls['podcast-logo'];
        if (sceneSlot && !sceneSlot.isVideo) {
          if (mediaImageRef.current && mediaImageRef.current.complete) drawCover(mediaImageRef.current);
        } else if (podcastLogoSlideImgRef.current && podcastLogoSlideImgRef.current.complete) {
          drawCover(podcastLogoSlideImgRef.current);
        }
      } else if (currentScene === 'featuring-slide') {
        const sceneSlot = fileObjectUrls['featuring-slide'];
        if (sceneSlot && !sceneSlot.isVideo) {
          if (mediaImageRef.current && mediaImageRef.current.complete) drawCover(mediaImageRef.current);
        } else if (featuringSlideImgRef.current && featuringSlideImgRef.current.complete) {
          drawCover(featuringSlideImgRef.current);
        }
      } else if (currentScene === 'intro-video') {
        const sceneSlot = fileObjectUrls['intro-video'];
        if (sceneSlot && sceneSlot.isVideo) {
          if (mediaVideoRef.current && mediaVideoRef.current.readyState >= 2) drawCover(mediaVideoRef.current);
        } else if (introVideoRef.current && introVideoRef.current.readyState >= 2) {
          drawCover(introVideoRef.current);
        }
      } else if (currentScene === 'end-slide') {
        const sceneSlot = fileObjectUrls['end-slide'];
        if (sceneSlot && !sceneSlot.isVideo) {
          if (mediaImageRef.current && mediaImageRef.current.complete) drawCover(mediaImageRef.current);
        } else if (endSlideImgRef.current && endSlideImgRef.current.complete) {
          drawCover(endSlideImgRef.current);
        }
      } else {
        const sceneSlot = fileObjectUrls[currentScene];
        if (sceneSlot) {
          if (sceneSlot.isVideo) {
            if (mediaVideoRef.current && mediaVideoRef.current.readyState >= 2) {
              drawCover(mediaVideoRef.current);
            }
          } else {
            if (mediaImageRef.current && mediaImageRef.current.complete && mediaImageRef.current.naturalWidth) {
              drawCover(mediaImageRef.current);
            }
          }
        } else if (currentScene === 'starting-soon') {
          if (startingSoonImgRef.current && startingSoonImgRef.current.complete && startingSoonImgRef.current.naturalWidth) {
            drawCover(startingSoonImgRef.current, 'top');
          }
        }
        drawBranding();
      }

      animId = requestAnimationFrame(drawFrame);
    };

    drawFrame();
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [currentScene, fileObjectUrls, settings]);

  const handleGoLive = async () => {
    if (isLive) {
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      setIsLive(false);
      setStatusText('Not live');
      return;
    }

    if (!settings.whipUrl) {
      alert('Please add your Cloudflare WHIP URL in the settings sidebar first.');
      return;
    }

    setStatusText('Connecting WHIP stream...');
    try {
      const canvasStream = canvasRef.current.captureStream(30);
      let audioTrack = null;

      try {
        // Capture mic stream initially to have it in the mix
        await getMic();
        
        // Initialize/update the mixer
        await updateAudioMixer();
        
        if (mixedDestinationRef.current) {
          audioTrack = mixedDestinationRef.current.stream.getAudioTracks()[0];
        }
      } catch (e) {
        console.warn('Audio tracks setup error. Streaming video only.', e);
      }

      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      canvasStream.getVideoTracks().forEach(track => {
        pc.addTransceiver(track, { direction: 'sendonly' });
      });

      if (audioTrack) {
        pc.addTransceiver(audioTrack, { direction: 'sendonly' });
      }

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      await new Promise(resolve => {
        if (pc.iceGatheringState === 'complete') return resolve();
        pc.addEventListener('icegatheringstatechange', () => {
          if (pc.iceGatheringState === 'complete') resolve();
        });
      });

      const response = await fetch(settings.whipUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/sdp' },
        body: pc.localDescription.sdp,
      });

      if (!response.ok) {
        setStatusText(`WHIP publish failed: ${response.status} ${response.statusText}`);
        pc.close();
        pcRef.current = null;
        return;
      }

      const answerSdp = await response.text();
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

      setIsLive(true);
      setStatusText('Live — publishing to Cloudflare');
    } catch (err) {
      console.error(err);
      setStatusText(`Connection Error: ${err.message}`);
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex flex-col lg:flex-row">
      <div className="flex-1 flex flex-col p-6 gap-6 min-w-0">
        <div className="flex items-center justify-between border-b border-white/[0.04] pb-4">
          <div className="flex items-center gap-4">
            <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-16 h-16 rounded-full border border-blue-900/30" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Tv className="w-4 h-4 text-red-500 animate-pulse" />
                <p className="text-red-500/70 text-[10px] font-black uppercase tracking-[0.4em]">Live production desk</p>
              </div>
              <h1 className="text-3xl font-black uppercase tracking-tight text-white font-display">LIVE</h1>
            </div>
          </div>
        </div>

        <div className="bg-[#04060c] border border-blue-900/30 rounded-xl overflow-hidden relative aspect-video flex items-center justify-center shadow-2xl shadow-blue-950/20">
          <canvas ref={canvasRef} width="1280" height="720" className="w-full h-full object-contain" />
          <div className={`absolute top-4 left-4 bg-red-600 text-white font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded flex items-center gap-2 shadow-lg transition-all duration-300 ${isLive ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
            <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
            LIVE
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Active Scene Select</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {SCENES.map(scene => (
              <button
                key={scene.id}
                onClick={() => selectScene(scene.id)}
                className={`py-3 px-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all duration-200 truncate ${
                  currentScene === scene.id
                    ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/20'
                    : 'bg-[#0e1324] border-blue-900/40 text-slate-200 hover:border-blue-500 hover:text-white hover:bg-slate-800'
                }`}
              >
                {scene.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#10141f] border border-white/[0.06] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleGoLive}
              className={`flex items-center gap-2 font-black text-sm uppercase tracking-wider px-8 py-4 rounded-xl transition duration-200 ${
                isLive
                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-950/20'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
              }`}
            >
              {isLive ? (
                <>
                  <Square className="w-4 h-4" /> Stop Streaming
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" /> Go Live
                </>
              )}
            </button>
            <div>
              <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Streaming Server Status</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
                <span className="text-xs text-slate-300 font-semibold">{statusText}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-[360px] bg-[#0c0f17] border-t lg:border-t-0 lg:border-l border-white/[0.08] p-6 flex flex-col gap-6 overflow-y-auto max-h-screen">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-black text-xs uppercase tracking-wider">Audio Levels</h3>
            <button
              onClick={handleTestAudio}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-2 py-1 rounded text-[10px] uppercase transition"
            >
              Test Audio
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">Microphone Source</label>
            <select
              value={selectedAudioDevice}
              onChange={(e) => handleAudioDeviceChange(e.target.value)}
              className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
            >
              {audioDevices.map(d => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Microphone (${d.deviceId.slice(0, 5)})`}
                </option>
              ))}
              {audioDevices.length === 0 && <option value="">No microphones found</option>}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">Desktop Audio Source</label>
            <select
              value={selectedDesktopDevice}
              onChange={(e) => handleDesktopDeviceChange(e.target.value)}
              className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
            >
              <option value="screenshare">Screen Share Audio (Browser default)</option>
              {audioDevices.map(d => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Audio Input (${d.deviceId.slice(0, 5)})`}
                </option>
              ))}
            </select>
          </div>

          <p className="text-slate-500 text-[10px] leading-normal">
            Verify microphone and system audio capture. Note: For Screen Share Audio, check "Share audio" in the browser popup. If Screen Share Audio is not supported on your device/OS, select a loopback input (e.g. Stereo Mix, VB-Cable) from the Desktop Audio Source dropdown.
          </p>

          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase tracking-wider">
                <span className="text-slate-400 font-semibold">Mic Input</span>
                <span className={`font-black ${audioStatus.mic === 'Connected' ? 'text-green-400' : 'text-slate-500'}`}>
                  {audioStatus.mic}
                </span>
              </div>
              <div className="bg-[#04060c] border border-blue-950 rounded-md h-3.5 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-75"
                  style={{ width: `${levels.mic}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase tracking-wider">
                <span className="text-slate-400 font-semibold">Desktop / System Audio</span>
                <span className={`font-black ${audioStatus.desktop === 'Connected' ? 'text-green-400' : 'text-slate-500'}`}>
                  {audioStatus.desktop}
                </span>
              </div>
              <div className="bg-[#04060c] border border-blue-950 rounded-md h-3.5 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-75"
                  style={{ width: `${levels.desktop}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <hr className="border-white/[0.04]" />

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-white font-black text-sm uppercase tracking-wider flex items-center gap-1.5">
              <StickyNote className="w-4 h-4 text-blue-500" /> Podcast Notes
            </h3>
            <button
              onClick={loadNotes}
              disabled={loadingNotes}
              className="text-[10px] text-slate-400 hover:text-white uppercase font-bold bg-white/[0.04] px-2.5 py-1 rounded hover:bg-white/[0.08] transition"
            >
              Refresh
            </button>
          </div>
          <p className="text-slate-500 text-xs mt-1 mb-3">
            Your show notes — click a link to open the video.
          </p>

          <div className="max-h-[260px] overflow-y-auto space-y-3 pr-1 border-b border-white/[0.04] pb-4">
            {loadingNotes && <div className="text-[11px] text-slate-500 italic">Loading notes…</div>}
            {notesError && <div className="text-[11px] text-red-500 font-semibold">Error loading notes: {notesError}</div>}
            {!loadingNotes && !notesError && notes.length === 0 && (
              <div className="text-[11px] text-slate-500 italic">No notes found.</div>
            )}
            {!loadingNotes && !notesError && Object.entries(groupNotes()).map(([folder, folderNotes]) => (
              <div key={folder} className="space-y-1.5">
                <div className="text-[10px] font-black text-blue-500 uppercase tracking-wider mt-1">{folder}</div>
                {folderNotes.map(n => (
                  <div key={n.id} className="bg-[#0e1324] border border-blue-900/40 p-3 rounded-lg space-y-1">
                    {n.tags && (
                      <span className="inline-block bg-white/[0.06] text-slate-400 text-[9px] font-bold px-2 py-0.5 rounded-full mb-1">
                        {n.tags}
                      </span>
                    )}
                    {n.notes && <p className="text-[11px] text-slate-200 leading-normal">{n.notes}</p>}
                    {n.links && n.links.split(/\s+/).filter(Boolean).map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-400 hover:underline break-all block mt-1"
                      >
                        {link}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-white font-black text-sm uppercase tracking-wider flex items-center gap-2">
            <SettingsIcon className="w-4 h-4 text-slate-400" /> Studio Console Config
          </h2>
          <p className="text-slate-500 text-xs mt-1">Configuration parameters are stored locally.</p>
        </div>

        <hr className="border-white/[0.04]" />

        <div className="space-y-2">
          <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">Cloudflare WHIP URL</label>
          <input
            type="text"
            placeholder="https://customer-xxxx.cloudflarestream.com/xxxx/webRTC/publish"
            value={settings.whipUrl}
            onChange={(e) => updateSetting('whipUrl', e.target.value)}
            className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-800 focus:outline-none focus:border-red-500/50"
          />
          <p className="text-[10px] text-slate-600 leading-normal">
            Obtain WebRTC publish endpoint from Cloudflare Dashboard Live Inputs.
          </p>
        </div>

        <hr className="border-white/[0.04]" />

        <div className="space-y-4">
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-wider">Stream Keys</h3>
            <p className="text-slate-500 text-[10px] leading-normal mt-0.5">
              Set these once. After that, every episode is just Go Live — nothing to re-enter unless YouTube or Rumble gives you a new key.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">YouTube Stream Key</label>
            <input
              type="text"
              placeholder="paste your YouTube key"
              value={settings.youtubeKey || ''}
              onChange={(e) => updateSetting('youtubeKey', e.target.value)}
              className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">Rumble Server URL</label>
            <input
              type="text"
              placeholder="rtmp://..."
              value={settings.rumbleRtmpUrl || ''}
              onChange={(e) => updateSetting('rumbleRtmpUrl', e.target.value)}
              className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">Rumble Stream Key</label>
            <input
              type="text"
              placeholder="paste your Rumble key"
              value={settings.rumbleKey || ''}
              onChange={(e) => updateSetting('rumbleKey', e.target.value)}
              className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
            />
          </div>

          <button
            onClick={handleSaveKeys}
            disabled={isPreparing}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg text-xs transition duration-150 disabled:opacity-50"
          >
            {isPreparing ? 'Saving...' : 'Save Keys'}
          </button>

          {prepareStatus && (
            <p className="text-[11px] text-amber-500 leading-normal">{prepareStatus}</p>
          )}
          {connectionStatus && (
            <p className="text-[11px] text-green-400 leading-normal">{connectionStatus}</p>
          )}
        </div>



        <hr className="border-white/[0.04]" />

        <div className="space-y-3">
          <p className="text-slate-400 text-xs font-black uppercase tracking-wider">Sponsor Banner</p>
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest block">Promo Text/Code</label>
            <input
              type="text"
              placeholder="PROMO CODE: GRIM"
              value={settings.sponsorCode}
              onChange={(e) => updateSetting('sponsorCode', e.target.value)}
              className="w-full bg-[#0e1324] border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500/50"
            />
          </div>
          <div className="flex items-center justify-between bg-[#0e1324] border border-blue-900/40 p-3 rounded-lg">
            <span className="text-xs text-slate-400 font-semibold">Enable Sponsor Overlay</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sponsorActive}
                onChange={(e) => updateSetting('sponsorActive', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-600" />
            </label>
          </div>
        </div>

        <hr className="border-white/[0.04]" />



        <div className="bg-[#10141f] border border-white/[0.06] rounded-xl p-4 space-y-2 text-slate-400 text-[11px] leading-relaxed">
          <p className="font-black text-white uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-400" /> Camera & Display Share
          </p>
          <p>
            Mono Camera (Main Screen) and Split-Screen (Main Screen + Guest) scenes will request microphone, camera, and display recording access when activated.
          </p>
        </div>
      </div>
    </div>
  );
}
