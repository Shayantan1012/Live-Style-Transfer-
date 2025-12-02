# 🎨 IEEE Art Style Converter

A full-stack **Neural Style Transfer** web application built with:

- 🧠 **Python + PyTorch + VGG19** (backend)  
- ⚛️ **React + Vite** (frontend)  

Users can upload a **content** image and a **style** image, choose the number of iterations, and get a stylized output directly in the browser.

---

## ✨ Features

- Upload **Input Image** and **Style Reference** from the browser  
- Adjustable **iterations** for style strength & quality  
- Real-time **preview** of the styled output  
- Download final styled image as `.png`  
- Fully REST-based API using **Flask**  
- GPU support via PyTorch (CUDA if available)  
- CORS-enabled for local frontend–backend communication  
- Automatic cleanup of temporary files on the server  

---

## 🧱 Project Structure

```text
.
├── backend/
│   ├── app.py                 # Flask API server (style-transfer endpoint)
│   ├── style_transfer_full.py # PyTorch VGG19 style transfer implementation
│   ├── uploads/               # Temporary input images
│   ├── outputs/               # Temporary output images
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── IEEEArtStyleConverter.jsx  # Main React component (UI)
    │   └── ieee-style.scss            # Styling for the UI
    ├── index.html
    ├── package.json
    └── vite.config.js
⚙️ Backend Setup (Flask + PyTorch)
1️⃣ Create & activate virtual environment
bash
Copy code
cd backend
python -m venv venv

# macOS / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate
2️⃣ Install dependencies
bash
Copy code
pip install -r requirements.txt
Make sure requirements.txt contains (at least):

txt
Copy code
flask
flask-cors
torch
torchvision
tqdm
Pillow
3️⃣ Run the Flask server
bash
Copy code
python app.py
By default, it runs on:

text
Copy code
http://localhost:5000
🧠 Backend API
POST /api/style-transfer
Runs neural style transfer on uploaded content & style images.

Request
Method: POST

Content-Type: multipart/form-data

Fields:

content (file) – content image

style (file) – style reference image

iterations (number, optional) – default: 200

Example (cURL)
bash
Copy code
curl -X POST http://localhost:5000/api/style-transfer \
  -F "content=@content.jpg" \
  -F "style=@style.jpg" \
  -F "iterations=200"
Response (JSON)
json
Copy code
{
  "success": true,
  "output_image": "<base64-encoded PNG>"
}
GET /api/status
Simple health + device check.

json
Copy code
{
  "status": "ok",
  "torch_device": "cuda"  // or "cpu"
}
🎛️ Neural Style Transfer (PyTorch)
Implemented in style_transfer_full.py:

Uses VGG19 pretrained on ImageNet (torchvision.models.vgg19)

Content image & style image resized to image_size=500 by default

Content loss layer:

conv4_2 (layer "21")

Style loss layers:

"0", "5", "10", "19", "28"

Loss Function
text
Copy code
Total Loss = content_weight * ContentLoss
           + style_weight   * StyleLoss
           + tv_weight      * TotalVariationLoss
Default parameters:

content_weight = 1.0

style_weight = 1e5

tv_weight = 1e-6

iterations = 200

Optimization: Adam (lr=0.02)

⚛️ Frontend Setup (React + Vite)
The UI lives in the frontend/ folder and uses the IEEEArtStyleConverter component.

1️⃣ Install dependencies
bash
Copy code
cd frontend
npm install
2️⃣ Set backend URL (Vite env)
Create a file .env (or .env.local) in frontend/ with:

env
Copy code
VITE_BACKEND_URL=http://localhost:5000
This is used in the component via import.meta.env.VITE_BACKEND_URL.

3️⃣ Run the frontend
bash
Copy code
npm run dev
Vite usually runs at:

text
Copy code
http://localhost:5173
🧩 IEEEArtStyleConverter Component
Main UI component: IEEEArtStyleConverter.jsx

Key Behaviors
State hooks:

contentFile, styleFile

contentPreview, stylePreview

outputImage (data URL)

iterations

loading

Upload handlers:

handleContentUpload – selects content image & previews it

handleStyleUpload – selects style image & previews it

Actions:

handleUpload – sends FormData to backend /api/style-transfer using fetch

handleReset – clears all images and state

handleSave – triggers download of the styled image as styled_output.png

Fetch Logic (simplified)
js
Copy code
const formData = new FormData();
formData.append("content", contentFile);
formData.append("style", styleFile);
formData.append("iterations", Number(iterations));

const backendBase = import.meta.env.VITE_BACKEND_URL || "";
const res = await fetch(`${backendBase}/api/style-transfer`, {
  method: "POST",
  body: formData,
  signal: controller.signal,
  credentials: "include",
});

const data = await res.json();
setOutputImage(`data:image/png;base64,${data.output_image}`);
An AbortController is used with a 120s timeout to avoid hanging requests.

🎨 Styling
The component uses SCSS file: ieee-style.scss.

Basic layout:

Three main panels:

Input Image

Style Reference

Styled Output

A controls section:

Iterations input

Upload button

Reset button

Save Output button

You can customize the colors, typography, and layout in ieee-style.scss.

🧹 Temporary Files & Cleanup
The backend:

Saves content & style images under uploads/

Writes generated images under outputs/

After each request, it deletes:

the content image

the style image

the generated output image

This keeps the server storage clean over time.

🧪 End-to-End Flow
User opens React app in browser.

User selects:

Input Image

Art Style Image

User sets Iterations (e.g., 200) and clicks Upload.

Frontend sends a POST /api/style-transfer with FormData.

Backend runs Neural Style Transfer using VGG19.

Backend responds with Base64 encoded PNG.

Frontend displays styled output & allows user to Save Output.

📸 Screenshots / Demo
(Add your own images here)

markdown
Copy code
![App UI](assets/app-ui.png)
![Style Transfer Example](assets/style-example.png)
🙌 Acknowledgements
A Neural Algorithm of Artistic Style — Gatys et al.

PyTorch & TorchVision teams

React & Vite ecosystem

📄 License
MIT License © 2025 — Your Name / Organization
