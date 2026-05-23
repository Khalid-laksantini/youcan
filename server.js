import express from "express";
import axios from "axios";

const app = express();

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI;

app.get("/", (req, res) => {
  res.send(`
    <h1>YouCan OAuth App Running</h1>
    <a href="https://seller-area.youcan.shop/admin/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope[]=*">
      Connect YouCan
    </a>
  `);
});

app.get("/callback", async (req, res) => {
  const code = req.query.code;

  if (!code) {
    return res.status(400).send("Missing OAuth code");
  }

  try {
    const response = await axios.post(
      "https://api.youcan.shop/oauth/token",
      {
        grant_type: "authorization_code",
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        code: code,
      }
    );

    res.send(`
      <h1>OAuth Success</h1>

      <h2>Access Token</h2>
      <textarea style="width:100%;height:180px">${response.data.access_token}</textarea>

      <h2>Refresh Token</h2>
      <textarea style="width:100%;height:180px">${response.data.refresh_token}</textarea>
    `);
  } catch (error) {
    console.error(error.response?.data || error.message);

    res.status(500).json({
      error: error.response?.data || error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});