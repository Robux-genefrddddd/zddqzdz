export function GrokLogo({ size = "large" }: { size?: "small" | "large" }) {
  const imgSize = size === "large" ? "w-56 h-auto" : "w-24 h-auto";

  return (
    <div className="flex flex-col items-center gap-4">
      <img
        src="https://cdn.builder.io/api/v1/image/assets%2F6e8d75e0596b45609ed910165cfd6704%2F112ac2a0f9a64ec18aa1e93b9d55e71a?format=webp&width=800&height=1200"
        alt="VanIA Logo"
        className={`${imgSize} object-contain`}
      />
    </div>
  );
}

export function GrokIcon({ className = "" }: { className?: string }) {
  return (
    <img
      src="https://cdn.builder.io/api/v1/image/assets%2F6e8d75e0596b45609ed910165cfd6704%2F112ac2a0f9a64ec18aa1e93b9d55e71a?format=webp&width=800&height=1200"
      alt="VanIA Icon"
      className={`w-6 h-6 object-contain ${className}`}
    />
  );
}
