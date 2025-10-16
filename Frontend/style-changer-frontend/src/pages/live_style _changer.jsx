import React, { useEffect, useState } from "react";
import "./ieee-style.scss";

/**
 * IEEEArtStyleConverter (Fetch API version)
 * - Replaces axios / redux thunk with fetch + FormData
 * - AbortController used for timeout
 * - Revokes object URLs on unmount to avoid leaks
 */
export default function IEEEArtStyleConverter() {
  const [contentFile, setContentFile] = useState(null);
  const [styleFile, setStyleFile] = useState(null);
  const [contentPreview, setContentPreview] = useState(null);
  const [stylePreview, setStylePreview] = useState(null);
  const [outputImage, setOutputImage] = useState(null); // data URL
  const [iterations, setIterations] = useState(200);
  const [loading, setLoading] = useState(false);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      if (contentPreview) URL.revokeObjectURL(contentPreview);
      if (stylePreview) URL.revokeObjectURL(stylePreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContentUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (contentPreview) URL.revokeObjectURL(contentPreview);
    setContentFile(file);
    setContentPreview(URL.createObjectURL(file));
  };

  const handleStyleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (stylePreview) URL.revokeObjectURL(stylePreview);
    setStyleFile(file);
    setStylePreview(URL.createObjectURL(file));
  };

  const handleReset = () => {
    if (contentPreview) URL.revokeObjectURL(contentPreview);
    if (stylePreview) URL.revokeObjectURL(stylePreview);
    setContentFile(null);
    setStyleFile(null);
    setContentPreview(null);
    setStylePreview(null);
    setOutputImage(null);
    setIterations(200);
    setLoading(false);
  };

  const handleSave = () => {
    if (!outputImage) return;
    const link = document.createElement("a");
    link.href = outputImage;
    link.download = "styled_output.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    if (!contentFile || !styleFile) {
      alert("Please upload both content and style images first.");
      return;
    }

    setLoading(true);
    setOutputImage(null);

    const formData = new FormData();
    formData.append("content", contentFile);
    formData.append("style", styleFile);
    formData.append("iterations", Number(iterations));

    // debug FormData contents
    for (const pair of formData.entries()) {
      console.log("FormData:", pair[0], pair[1]);
    }

    // Use AbortController to add timeout to fetch
    const controller = new AbortController();
    const timeoutMs = 120000; // 120s
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      // Replace VITE_BACKEND_URL + endpoint as appropriate
      const backendBase = import.meta.env.VITE_BACKEND_URL || "";
      const res = await fetch(`${backendBase}/api/style-transfer`, {
        method: "POST",
        body: formData,
        // Important: DO NOT set Content-Type header for FormData — browser will set it
        signal: controller.signal,
        // include credentials if your backend requires cookies; otherwise remove
        credentials: "include",
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        // try to parse JSON error if present
        let errorBody = null;
        try {
          errorBody = await res.json();
        } catch (e) {
          errorBody = await res.text();
        }
        console.error("Server returned error:", res.status, errorBody);
        alert(`Server error: ${res.status}. See console for details.`);
        return;
      }

      // assume server sends JSON like { success: true, output_image: "<base64>" }
      const data = await res.json();
      console.log("Server payload:", data);

      if (data?.success && data?.output_image) {
        setOutputImage(`data:image/png;base64,${data.output_image}`);
      } else if (data?.output_image) {
        // fallback if server doesn't include success flag
        setOutputImage(`data:image/png;base64,${data.output_image}`);
      } else {
        console.error("Unexpected response shape:", data);
        alert("Failed to process image. Check console for server response.");
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        console.error("Upload aborted (timeout).");
        alert("Request timed out. Try reducing image size or increasing timeout.");
      } else {
        console.error("Fetch error:", err);
        alert("Network error while uploading. See console for details.");
      }
    } finally {
      setLoading(false);
    }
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
          {/* Input Image Panel */}
          <div className="panel">
            <div className="panel-title">📸 Input Image</div>
            <div className="panel-content">
              <label className={`upload-area ${contentPreview ? "has-image" : ""}`}>
                {contentPreview ? (
                  <img
                    src={contentPreview}
                    alt="Input Preview"
                    className="style-preview-image"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <div className="upload-icon">🖼️</div>
                    <div className="upload-text">
                      <strong>Upload Image</strong>
                      <div>Click or drag to select</div>
                    </div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleContentUpload}
                  style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                />
              </label>
            </div>
          </div>

          {/* Style Reference Panel */}
          <div className="panel">
            <div className="panel-title">🎨 Style Reference</div>
            <div className="panel-content">
              <label className={`upload-area ${stylePreview ? "has-image" : ""}`}>
                {stylePreview ? (
                  <img
                    src={stylePreview}
                    alt="Style Preview"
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
                  style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                />
              </label>
            </div>
          </div>

          {/* Styled Output */}
          <div className="panel">
            <div className="panel-title">✨ Styled Output</div>
            <div className="panel-content">
              {loading ? (
                <p style={{ color: "#00d4ff" }}>Processing... please wait ⏳</p>
              ) : outputImage ? (
                <img
                  src={outputImage}
                  alt="Styled Output"
                  className="style-preview-image"
                />
              ) : (
                <p style={{ color: "#808ca0" }}>Your output will appear here</p>
              )}
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="controls-section">
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
              width: "100%",
            }}
          >
            <label
              style={{
                color: "#00d4ff",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              Iterations:
              <input
                type="number"
                min="10"
                max="1000"
                value={iterations}
                onChange={(e) => setIterations(Number(e.target.value))}
                style={{
                  width: "100px",
                  padding: "6px",
                  borderRadius: "6px",
                  border: "1px solid #00d4ff",
                  backgroundColor: "rgba(0,0,0,0.2)",
                  color: "#fff",
                  textAlign: "center",
                }}
              />
            </label>

            <button className="btn btn-primary" onClick={handleUpload} disabled={loading}>
              {loading ? "Processing..." : "Upload"}
            </button>

            <button className="btn btn-secondary" onClick={handleReset} disabled={loading}>
              Reset
            </button>

            <button className="btn btn-secondary" onClick={handleSave} disabled={!outputImage}>
              Save Output
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
