import React, { useRef, useState, useEffect } from "react";
import "./ieee-style.scss";

export default function IEEEArtStyleConverter() {
  const canvasRef = useRef(null);
  const [inputImage, setInputImage] = useState(null);
  const [inputPreview, setInputPreview] = useState(null);
  const [styleImage, setStyleImage] = useState(null);
  const [stylePreview, setStylePreview] = useState(null);

  useEffect(() => {
    drawOutput();
  }, [inputImage, styleImage]);

  const drawOutput = () => {
    const canvas = canvasRef.current;
    if (!canvas || !inputImage) return;
    const ctx = canvas.getContext("2d");

    canvas.width = inputImage.width;
    canvas.height = inputImage.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(inputImage, 0, 0, canvas.width, canvas.height);

    // Apply light blend of style
    if (styleImage) {
      ctx.globalAlpha = 0.25;
      ctx.drawImage(styleImage, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    }
  };

  const handleInputUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setInputImage(img);
      setInputPreview(url);
    };
    img.src = url;
  };

  const handleStyleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setStyleImage(img);
      setStylePreview(url);
    };
    img.src = url;
  };

  const handleSave = () => {
    const c = canvasRef.current;
    if (!c) return;
    const link = document.createElement("a");
    link.download = "styled-image.png";
    link.href = c.toDataURL("image/png");
    link.click();
  };

  const handleReset = () => {
    setInputImage(null);
    setInputPreview(null);
    setStyleImage(null);
    setStylePreview(null);
  };

  return (
    <div className="ieee-app-root">
      <header>
        <div className="header-content">
          <div className="logo-section">
            <div className="ieee-logo" />
            <div className="header-text">
              <h1>IEEE Art Style Converter</h1>
              <p>Static Image Processing System</p>
            </div>
          </div>
          <div className="header-badge">🖼️ IMAGE MODE</div>
        </div>
      </header>

      <div className="container">
        <div className="panels-grid">
          {/* Input Image */}
          <div className="panel input-panel">
            <div className="panel-title">📸 Input Image</div>
            <div className="panel-content">
              <label
                className={`upload-area ${inputPreview ? "has-image" : ""}`}
                aria-label="Upload input image"
              >
                {inputPreview ? (
                  <img
                    src={inputPreview}
                    alt="Input preview"
                    className="style-preview-image"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <div className="upload-icon">🖼️</div>
                    <div className="upload-text">
                      <strong>Upload Image</strong>
                      <div>Click or drag to select an image</div>
                    </div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleInputUpload}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0,
                    cursor: "pointer",
                  }}
                />
              </label>
            </div>
          </div>

          {/* Style Reference */}
          <div className="panel style-panel">
            <div className="panel-title">🎨 Style Reference</div>
            <div className="panel-content">
              <label
                className={`upload-area ${stylePreview ? "has-image" : ""}`}
                aria-label="Upload style image"
              >
                {stylePreview ? (
                  <img
                    src={stylePreview}
                    alt="Style preview"
                    className="style-preview-image"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <div className="upload-icon">📤</div>
                    <div className="upload-text">
                      <strong>Upload Art Style</strong>
                      <div>Click or drag to select</div>
                    </div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleStyleUpload}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0,
                    cursor: "pointer",
                  }}
                />
              </label>
            </div>
          </div>

          {/* Output */}
          <div className="panel output-panel">
            <div className="panel-title">✨ Styled Output</div>
            <div className="panel-content">
              <div className="video-placeholder">
                <canvas ref={canvasRef} aria-label="Styled output canvas" />
              </div>
            </div>
          </div>
        </div>

        {/* Only Buttons (Removed Slider) */}
        <div className="controls-section">
          <div className="button-group">
            <button className="btn btn-secondary" onClick={handleReset}>
              🔄 Reset
            </button>
            <button className="btn btn-secondary" onClick={handleSave}>
              💾 Save Output
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
