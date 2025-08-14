import html2canvas from "html2canvas";

// Common funtion for taking entire page screen shot.
export const takeSnapshot = (ref: any, showToast: any, fileName: string) => {

  console.log("Test: Container Height:", ref.current.scrollHeight);
  console.log("Test: Window Height:", window.innerHeight);
  console.log("Test: Bounding Client Rect:", ref.current.getBoundingClientRect());


  showToast("Downloading...", "success", 3000);
  
  setTimeout(() => {
    html2canvas(ref.current, {
      scrollY: -window.scrollY, // Capture from top
      scrollX: 0,
      useCORS: true,
      windowWidth: ref.current.scrollWidth,
      windowHeight: ref.current.scrollHeight, // Ensure it captures full height
    })
      .then((canvas: any) => {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `${fileName}.png`;
        link.click();
      })
      .catch((error: any) => {
        console.error("Error capturing full content:", error);
        showToast("Failed to download snapshot", "error", 3000);
      });
  }, 1);
};

export const takeComponentSnapShot = (ref: any, showToast: any) => {
  showToast("Downloading...", "success", 3000);

    setTimeout(() => {
      html2canvas(ref.current).then((canvas) => {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `App-volume-or-usage.png`;
        link.click();
      });
    }, 1);
}

