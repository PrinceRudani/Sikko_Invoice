import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="h-screen w-full relative overflow-hidden font-sans">
      {/* Persistent Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      >
        <source src="/final_video.mp4" type="video/mp4" />
      </video>

      {/* Overlay */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/20 z-10"></div>

      {/* Form Content Container — overflow-y-auto scrolls on very short/small screens */}
      <div className="relative z-20 w-full h-full overflow-y-auto flex flex-col items-center justify-center px-4 py-4">
        <Outlet />
      </div>
    </div>
  );
}
