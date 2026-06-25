export default function Avatar() {
  return (
    <div className="message-avatar" aria-hidden="true">
      <svg viewBox="0 0 24 24" role="img" aria-label="AI assistant">
        <path
          d="M12 4.5c-2.44 0-4.41 1.97-4.41 4.4v1.12a1.5 1.5 0 0 1-.77 1.31l-.7.39a1.5 1.5 0 0 0-.77 1.31v1.6c0 .83.68 1.5 1.5 1.5h.75v2.1c0 .8.65 1.45 1.45 1.45h6.9c.8 0 1.45-.65 1.45-1.45v-2.1h.75c.82 0 1.5-.67 1.5-1.5v-1.6a1.5 1.5 0 0 0-.77-1.31l-.7-.39a1.5 1.5 0 0 1-.77-1.31V8.9c0-2.43-1.97-4.4-4.41-4.4Zm-2.1 12.3h4.2v1.55h-4.2V16.8Zm1.05-9.1a1.05 1.05 0 1 1 2.1 0 1.05 1.05 0 0 1-2.1 0Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
