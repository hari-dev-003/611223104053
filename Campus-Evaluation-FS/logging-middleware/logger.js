
const BASEURL = "http://4.224.186.213/evaluation-service"
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJoYXJpZGV2dmlub3Roa3VtYXJAb3V0bG9vay5jb20iLCJleHAiOjE3ODM0ODcyMDgsImlhdCI6MTc4MzQ4NjMwOCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjAwYzdjZDUyLThlZjMtNDJiYS04NTM4LTQ5NTQ5NmJlNWUxMSIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImhhcmkgZGV2IG0gdiIsInN1YiI6IjQzOTE3NzM5LTdiYTgtNGFlZi1iM2I2LWU3ZjRhMWQ5MjI3OSJ9LCJlbWFpbCI6ImhhcmlkZXZ2aW5vdGhrdW1hckBvdXRsb29rLmNvbSIsIm5hbWUiOiJoYXJpIGRldiBtIHYiLCJyb2xsTm8iOiI2MTEyMjMxMDQwNTMiLCJhY2Nlc3NDb2RlIjoidlRheHVyIiwiY2xpZW50SUQiOiI0MzkxNzczOS03YmE4LTRhZWYtYjNiNi1lN2Y0YTFkOTIyNzkiLCJjbGllbnRTZWNyZXQiOiJoZUF0YVZxdkVuQ1dDeW53In0.TvW2am9H9n1O32b6149SlE9rAFbqwZpdfyCwA2d-YE8"

const Log = async (stack, level, pkg, message) => {
  try {
    const res = await fetch(`${BASEURL}/logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${AUTH_TOKEN}`
      },
      body: JSON.stringify({
        stack,
        level,
        package: pkg,
        message,
        timestamp: new Date().toISOString()
      })
    });

    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }

    console.log(`[${level.toUpperCase()}] ${pkg}: ${message}`);
  } catch (err) {
    console.error("Failed to send log:", err.message);
  }
}

export default Log;
