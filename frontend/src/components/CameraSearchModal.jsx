import { useEffect, useRef, useState } from 'react';
import { Camera, Upload, X, Search, RefreshCw, Sparkles } from 'lucide-react';

let cachedModelPromise = null;

const SHOPPING_LABEL_MAP = {
  'cellular telephone': 'smartphone',
  'cellphone': 'smartphone',
  'ipod': 'music player',
  'notebook': 'laptop',
  'laptop': 'laptop',
  'desktop computer': 'desktop computer',
  'digital watch': 'smart watch',
  'analog clock': 'watch',
  'stopwatch': 'watch',
  'reflex camera': 'dslr camera',
  'polaroid camera': 'camera',
  'headphone': 'headphones',
  'earphone': 'earphones',
  'television': 'smart tv',
  'monitor': 'computer monitor',
  'screen': 'monitor',
  'computer keyboard': 'keyboard',
  'mouse': 'wireless mouse',
  'running shoe': 'running shoes',
  'sneaker': 'sneakers',
  'sunglass': 'sunglasses',
  'sunglasses': 'sunglasses',
  'backpack': 'backpack',
  'water bottle': 'water bottle',
  'coffee mug': 'coffee mug',
  'loudspeaker': 'bluetooth speaker',
  'microphone': 'microphone',
  'joystick': 'gaming controller'
};

function mapLabelToShoppingQuery(rawClassName = '') {
  const firstLabel = rawClassName.split(',')[0].trim().toLowerCase();
  for (const [key, mapped] of Object.entries(SHOPPING_LABEL_MAP)) {
    if (firstLabel.includes(key)) {
      return mapped;
    }
  }
  return firstLabel;
}

async function loadMobileNetModel() {
  if (!cachedModelPromise) {
    cachedModelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const mobilenet = await import('@tensorflow-models/mobilenet');
      return mobilenet.load({ version: 2, alpha: 1.0 });
    })();
  }
  return cachedModelPromise;
}

export default function CameraSearchModal({ isOpen, onClose, onSearch }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const previewImgRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [detectedInfo, setDetectedInfo] = useState(null);
  const [recognitionError, setRecognitionError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setPreviewUrl('');
      setDetectedInfo(null);
      setRecognitionError('');
      setCameraError('');
      setSearchQuery('');
    }
    return () => stopCamera();
  }, [isOpen]);

  if (!isOpen) return null;

  const startCamera = async () => {
    setCameraError('');
    setRecognitionError('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is not supported in this browser or requires HTTPS. You can upload an image from your gallery instead.'
      );
      return;
    }

    try {
      stopCamera();
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });
      }

      streamRef.current = stream;
      setPreviewUrl('');
      setDetectedInfo(null);
      setCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError(
          'Camera permission was denied. Please allow camera access in your browser settings or upload an image from your gallery.'
        );
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError(
          'No camera was detected on this device. Please upload a product photo from your gallery.'
        );
      } else {
        setCameraError(
          'Unable to access the camera right now. Please upload an image from your gallery.'
        );
      }
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    setPreviewUrl(dataUrl);
    setDetectedInfo(null);
    setRecognitionError('');
    setSearchQuery('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    setCameraError('');
    setDetectedInfo(null);
    setRecognitionError('');
    setSearchQuery('');

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const identifyImage = async () => {
    if (!previewImgRef.current) return;
    setAnalyzing(true);
    setRecognitionError('');
    setDetectedInfo(null);

    try {
      const model = await loadMobileNetModel();
      const predictions = await model.classify(previewImgRef.current, 3);

      if (!Array.isArray(predictions) || predictions.length === 0 || predictions[0].probability < 0.15) {
        setRecognitionError(
          'Could not confidently identify a product from this image. Please type or edit the product name below.'
        );
        return;
      }

      const top = predictions[0];
      const mappedQuery = mapLabelToShoppingQuery(top.className);
      setDetectedInfo({
        rawLabel: top.className.split(',')[0].trim(),
        confidence: Math.round(top.probability * 100),
        alternatives: predictions.slice(1).map((p) => ({
          label: mapLabelToShoppingQuery(p.className),
          confidence: Math.round(p.probability * 100)
        }))
      });
      setSearchQuery(mappedQuery);
    } catch {
      setRecognitionError(
        'Image recognition could not run on this image. You can still type the product name below to search.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    onSearch(q);
    onClose();
  };

  return (
    <div className="pw-modal-backdrop" role="dialog" aria-modal="true" aria-label="Camera Product Search">
      <div className="pw-modal">
        <div className="pw-modal-head">
          <div>
            <h3>Visual Product Search</h3>
            <p>Take a photo or upload an image to identify the product and compare prices</p>
          </div>
          <button type="button" className="pw-modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="pw-modal-actions">
          <button type="button" className="pw-modal-btn primary" onClick={startCamera}>
            <Camera size={16} />
            {cameraActive ? 'Restart Camera' : 'Open Camera'}
          </button>

          <button
            type="button"
            className="pw-modal-btn secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            Upload from Gallery
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        {cameraError && <div className="pw-modal-alert error">{cameraError}</div>}

        {cameraActive && (
          <div className="pw-camera-stage">
            <video ref={videoRef} playsInline muted className="pw-camera-video" />
            <button type="button" className="pw-capture-btn" onClick={capturePhoto}>
              <Camera size={18} />
              Capture Photo
            </button>
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {previewUrl && (
          <div className="pw-preview-box">
            <img
              ref={previewImgRef}
              src={previewUrl}
              alt="Selected product preview"
              className="pw-preview-img"
              onLoad={identifyImage}
            />

            <div className="pw-preview-controls">
              {analyzing && (
                <div className="pw-modal-alert info">
                  <Sparkles size={15} />
                  <span>Analyzing image on-device (TensorFlow MobileNet)...</span>
                </div>
              )}

              {detectedInfo && (
                <div className="pw-modal-alert success">
                  <div>
                    <strong>Detected:</strong> {detectedInfo.rawLabel} ({detectedInfo.confidence}% confidence)
                  </div>
                  {detectedInfo.alternatives.length > 0 && (
                    <div className="pw-alt-chips">
                      <span>Also try:</span>
                      {detectedInfo.alternatives.map((alt, i) => (
                        <button
                          key={i}
                          type="button"
                          className="pw-alt-chip"
                          onClick={() => setSearchQuery(alt.label)}
                        >
                          {alt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {recognitionError && (
                <div className="pw-modal-alert error">{recognitionError}</div>
              )}

              <form onSubmit={handleSearchSubmit} className="pw-modal-search-form">
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Edit or enter product name..."
                  aria-label="Detected product query"
                />
                <button type="submit" disabled={!searchQuery.trim() || analyzing}>
                  <Search size={15} />
                  Search
                </button>
              </form>

              <button
                type="button"
                className="pw-retake-link"
                onClick={identifyImage}
                disabled={analyzing}
              >
                <RefreshCw size={13} />
                Re-analyze image
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
