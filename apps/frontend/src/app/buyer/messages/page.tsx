'use client';
import { useState, useEffect, useRef } from 'react';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useConversations, useMessages, useSendMessage, useCreateConversation } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/Toast';
import { MessageSquare, Send, Plus, User, Clock } from 'lucide-react';
import { format } from 'date-fns';

function ConvItem({ conv, active, onClick }: any) {
  const lastMsg = conv.messages?.[0];
  return (
    <div onClick={onClick}
      className="flex items-start gap-3 p-3 cursor-pointer transition-all rounded-xl mb-1"
      style={{ background: active ? '#FFF4DC' : 'transparent', border: active ? '1px solid #FECD6A' : '1px solid transparent' }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
        style={{ background: active ? '#F5A623' : '#E8EDF4', color: active ? '#0B1D3A' : '#5A6680' }}>
        {conv.title?.charAt(0) || conv.participants?.find((p: any) => p.user?.id !== '')?.user?.name?.charAt(0) || 'M'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold truncate" style={{ color: '#0B1D3A' }}>{conv.title || 'Conversation'}</p>
        {lastMsg && <p className="text-xs truncate mt-0.5" style={{ color: '#9AA3B5' }}>{lastMsg.content}</p>}
      </div>
    </div>
  );
}

export default function BuyerMessagesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: convs = [], isLoading: convsLoading } = useConversations();
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const { data: messages = [], isLoading: msgsLoading } = useMessages(activeConvId ?? '');
  const sendMsg = useSendMessage(activeConvId ?? '');
  const createConv = useCreateConversation();
  const [input, setInput] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !activeConvId) return;
    try {
      await sendMsg.mutateAsync(input.trim());
      setInput('');
    } catch { toast('Failed to send message', 'error'); }
  };

  const handleNewConv = async () => {
    if (!newTitle.trim()) { toast('Please enter a conversation title', 'warning'); return; }
    try {
      const conv = await createConv.mutateAsync({ title: newTitle, participantIds: [], firstMessage: `Hi, I'm interested in ${newTitle}` });
      setActiveConvId(conv.id); setShowNew(false); setNewTitle('');
      toast('Conversation started!', 'success');
    } catch { toast('Failed to create conversation', 'error'); }
  };

  return (
    <BuyerLayout>
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #EEF1F6', height: '70vh', display: 'flex' }}>
        {/* Left: conversation list */}
        <div style={{ width: '280px', borderRight: '1px solid #EEF1F6', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <div className="flex items-center justify-between p-4" style={{ borderBottom: '1px solid #EEF1F6' }}>
            <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Messages</h2>
            <button onClick={() => setShowNew(true)} className="btn btn-primary btn-sm p-1.5"><Plus className="w-4 h-4" /></button>
          </div>
          {showNew && (
            <div className="p-3" style={{ borderBottom: '1px solid #EEF1F6', background: '#FFFDF5' }}>
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)} className="inp text-sm mb-2" placeholder="Conversation topic..." autoFocus
                onKeyDown={e => e.key === 'Enter' && handleNewConv()} />
              <div className="flex gap-2">
                <button onClick={handleNewConv} disabled={createConv.isPending} className="btn btn-primary btn-sm flex-1">Start</button>
                <button onClick={() => setShowNew(false)} className="btn btn-ghost btn-sm">Cancel</button>
              </div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-2">
            {convsLoading ? <div className="p-4"><div className="shim h-12 rounded-xl mb-2" /><div className="shim h-12 rounded-xl" /></div>
            : (convs as any[]).length === 0 ? (
              <div className="p-6 text-center">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-20" style={{ color: '#9AA3B5' }} />
                <p className="text-xs" style={{ color: '#9AA3B5' }}>No conversations yet</p>
                <button onClick={() => setShowNew(true)} className="btn btn-primary btn-sm mt-3 text-xs">Start One</button>
              </div>
            ) : (convs as any[]).map((c: any) => (
              <ConvItem key={c.id} conv={c} active={activeConvId === c.id} onClick={() => setActiveConvId(c.id)} />
            ))}
          </div>
        </div>

        {/* Right: chat window */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {!activeConvId ? (
            <div className="flex-1 flex items-center justify-center flex-col" style={{ color: '#9AA3B5' }}>
              <MessageSquare className="w-12 h-12 opacity-20 mb-3" />
              <p className="font-medium">Select a conversation</p>
              <p className="text-sm mt-1">or start a new one with a supplier</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 p-4" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm" style={{ background: '#0B1D3A', color: '#F5A623' }}>
                  {(convs as any[]).find((c: any) => c.id === activeConvId)?.title?.charAt(0) || 'M'}
                </div>
                <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>
                  {(convs as any[]).find((c: any) => c.id === activeConvId)?.title || 'Conversation'}
                </p>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {msgsLoading ? <div className="text-center text-sm" style={{ color: '#9AA3B5' }}>Loading...</div>
                : (messages as any[]).length === 0 ? (
                  <div className="text-center py-8" style={{ color: '#9AA3B5' }}>
                    <p className="text-sm">No messages yet. Say hello!</p>
                  </div>
                ) : (messages as any[]).map((m: any) => {
                  const isMe = m.senderId === user?.id;
                  return (
                    <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className="max-w-xs lg:max-w-md">
                        {!isMe && <p className="text-xs font-semibold mb-1" style={{ color: '#9AA3B5' }}>{m.sender?.name}</p>}
                        <div className="px-4 py-2.5 rounded-2xl text-sm"
                          style={{ background: isMe ? '#0B1D3A' : '#F8F9FC', color: isMe ? '#fff' : '#0B1D3A', borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px' }}>
                          {m.content}
                        </div>
                        <p className="text-xs mt-1" style={{ color: '#D8DDE8', textAlign: isMe ? 'right' : 'left' }}>
                          {format(new Date(m.createdAt), 'h:mm a')}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="p-4" style={{ borderTop: '1px solid #EEF1F6' }}>
                <div className="flex gap-2">
                  <input value={input} onChange={e => setInput(e.target.value)} className="inp flex-1 text-sm"
                    placeholder="Type your message..."
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()} />
                  <button onClick={handleSend} disabled={!input.trim() || sendMsg.isPending}
                    className="btn btn-primary flex-shrink-0" style={{ padding: '10px 16px' }}>
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </BuyerLayout>
  );
}
