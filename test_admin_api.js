async function test() {
  try {
    const loginRes = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@placemux.com",
        password: "password123"
      })
    });
    const loginData = await loginRes.json();
    console.log("Login data:", loginData);
    if (!loginData.data) {
        console.error("Login failed!");
        return;
    }
    const token = loginData.data.accessToken;

    const res = await fetch("http://localhost:5000/api/admin/access-requests", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error:", err);
  }
}
test();
