import Avatar from "./Avatar.jsx";
import TypingIndicator from "./TypingIndicator.jsx";

const splitParagraphs = (text) =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

const parseAsteriskList = (text) => {
  const segments = text.split("*");
  if (segments.length < 3) {
    return null;
  }

  const leadText = segments[0].trim();
  const items = segments.slice(1).map((item) => item.trim()).filter(Boolean);

  if (items.length < 2) {
    return null;
  }

  return { leadText, items };
};

export default function MessageBubble({ message, isLoading = false }) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const isBot = !isUser && !isSystem;
  const trimmedText = message.text ? message.text.trim() : "";
  const asteriskList = trimmedText ? parseAsteriskList(trimmedText) : null;
  const paragraphs = trimmedText ? splitParagraphs(trimmedText) : [];

  return (
    <div
      className={`message-row ${isUser ? "user" : "bot"} ${
        isSystem ? "system" : ""
      }`}
    >
      {isBot ? <Avatar /> : null}
      <div
        className={`message-bubble ${isUser ? "user" : "bot"} ${
          isSystem ? "system" : ""
        }`}
      >
        {isLoading ? (
          <TypingIndicator />
        ) : (
          <>
            <div className="message-content">
              {asteriskList ? (
                <>
                  {asteriskList.leadText ? (
                    <p className="message-text">{asteriskList.leadText}</p>
                  ) : null}
                  <ul className="message-list-items">
                    {asteriskList.items.map((item, index) => (
                      <li key={`${item}-${index}`}>{item}</li>
                    ))}
                  </ul>
                </>
              ) : (
                paragraphs.map((paragraph, index) => (
                  <p key={`${paragraph}-${index}`} className="message-text">
                    {paragraph}
                  </p>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
