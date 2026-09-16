async function checkAtlantic() {
  try {
    const res = await fetch("https://www.theatlantic.com/feed/all/", {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const text = await res.text();
    console.log("Status:", res.status, "Length:", text.length);
    console.log("First 500 chars:", text.slice(0, 500));
  } catch (e) {
    console.error(e);
  }
}
checkAtlantic();
