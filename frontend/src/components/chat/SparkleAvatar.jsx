// The assistant's avatar: the DataSense AI logo, so chat messages
// match the brand in the top bar and browser tab.
export default function SparkleAvatar({ size = "md", thinking = false }) {
  return (
    <img
      src="/logo.svg"
      alt=""
      aria-hidden="true"
      className={`ds-avatar ds-avatar-${size}${thinking ? " thinking" : ""}`}
    />
  );
}
