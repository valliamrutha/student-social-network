import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import { StudentAvatar } from "../components/Icons";

function MessagesPage({ user, initialPeerId = "", searchQuery = "", onMessagesRead }) {
  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [selectedPeerId, setSelectedPeerId] = useState(initialPeerId);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const activePeerId = selectedPeerId || conversations[0]?.id || "";

  useEffect(() => {
    let cancelled = false;

    const fetchConversations = () => {
      apiRequest("/api/messages/conversations")
        .then((data) => {
          if (!cancelled) {
            setConversations(data.conversations || []);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoadingConversations(false);
        });
    };

    fetchConversations();
    const timer = setInterval(fetchConversations, 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!activePeerId) return;
    let cancelled = false;

    const fetchThread = () => {
      apiRequest(`/api/messages/${activePeerId}`)
        .then((data) => {
          if (cancelled) return;
          setError("");
          setMessages(data.messages || []);
          onMessagesRead?.();
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        });
    };

    fetchThread();
    const timer = setInterval(fetchThread, 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activePeerId, onMessagesRead]);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!draft.trim() || !activePeerId) return;

    setError("");
    setSending(true);
    try {
      const data = await apiRequest(`/api/messages/${activePeerId}`, {
        method: "POST",
        body: JSON.stringify({ text: draft.trim() }),
      });
      setMessages((prev) => [...prev, data.message]);
      setDraft("");

      const convData = await apiRequest("/api/messages/conversations");
      setConversations(convData.conversations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((peer) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      peer.name.toLowerCase().includes(q) ||
      (peer.major || "").toLowerCase().includes(q)
    );
  });

  const activePeer = conversations.find((c) => c.id === activePeerId) || null;

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Messages &amp; Chat</h1>
          <p className="muted-text">
            Chat directly with classmates and project teammates.
          </p>
        </div>
      </div>

      {loadingConversations ? (
        <div className="panel empty-state">
          <p>Loading conversations...</p>
        </div>
      ) : conversations.length === 0 ? (
        <div className="panel empty-state">
          <p>
            No other student accounts available to message yet. Register a second account to
            start chatting!
          </p>
        </div>
      ) : (
        <div className="chat-layout">
          {/* Peer Conversations List */}
          <aside className="chat-sidebar">
            <div className="chat-sidebar-header">Conversations</div>
            <div className="chat-peer-list">
              {filteredConversations.map((peer) => (
                <button
                  key={peer.id}
                  type="button"
                  className={`chat-peer-item ${activePeerId === peer.id ? "active" : ""}`}
                  onClick={() => {
                    setError("");
                    setSelectedPeerId(peer.id);
                  }}
                >
                  <StudentAvatar name={peer.name} avatarUrl={peer.avatarUrl} size={38} />
                  <div className="chat-peer-meta">
                    <div className="chat-peer-top">
                      <strong>{peer.name}</strong>
                      {peer.unreadCount > 0 && (
                        <span className="sidebar-badge">{peer.unreadCount}</span>
                      )}
                    </div>
                    <span className="muted-sm chat-preview-line">
                      {peer.lastMessage ? peer.lastMessage.text : peer.major}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          {/* Active Chat Thread */}
          <section className="chat-thread">
            {activePeer ? (
              <>
                <div className="chat-thread-header">
                  <div className="author-row">
                    <StudentAvatar
                      name={activePeer.name}
                      avatarUrl={activePeer.avatarUrl}
                      size={40}
                    />
                    <div>
                      <strong>{activePeer.name}</strong>
                      <div className="muted-sm">{activePeer.major}</div>
                    </div>
                  </div>
                </div>

                {error && <div className="form-error chat-error">{error}</div>}

                <div className="chat-messages-box">
                  {messages.length === 0 ? (
                    <p className="muted-sm chat-empty-note">
                      No messages yet with {activePeer.name}. Say hello below!
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.senderId === user.id;
                      return (
                        <div
                          key={msg.id}
                          className={`chat-bubble-row ${isMine ? "mine" : "theirs"}`}
                        >
                          <div className={`chat-bubble ${isMine ? "mine" : "theirs"}`}>
                            <p>{msg.text}</p>
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {!activePeer.canMessage ? (
                  <div className="chat-privacy-notice">
                    {activePeer.name} only accepts messages from connected friends.
                  </div>
                ) : (
                  <form className="chat-input-form" onSubmit={handleSend}>
                    <input
                      type="text"
                      placeholder={`Message ${activePeer.name}...`}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary" disabled={sending}>
                      {sending ? "Sending..." : "Send"}
                    </button>
                  </form>
                )}
              </>
            ) : (
              <div className="empty-state">Select a student to open chat.</div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default MessagesPage;
