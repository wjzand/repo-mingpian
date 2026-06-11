import { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Share2,
  Phone,
  Mail,
  MessageCircle,
  Trash2,
  BellPlus,
  Camera,
  Mic,
  Plus,
  Copy,
  Check,
  Clock,
  Calendar,
  X,
  Play,
  Square,
  Pause,
  XCircle,
  PhoneCall,
  MessageSquare,
  Users,
  Handshake,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { PRESET_TAGS } from '@/types';
import type { Tag, FollowUpRecord, VoiceNote, ScenePhoto } from '@/types';
import { db } from '@/db';

const COMMUNICATION_METHODS = [
  { key: 'phone', label: '电话', icon: PhoneCall },
  { key: 'wechat', label: '微信', icon: MessageSquare },
  { key: 'email', label: '邮件', icon: Mail },
  { key: 'meeting', label: '面谈', icon: Users },
  { key: 'other', label: '其他', icon: Handshake },
];

export default function CardDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const cards = useAppStore(s => s.cards);
  const tags = useAppStore(s => s.tags);
  const followUps = useAppStore(s => s.followUps);
  const addTag = useAppStore(s => s.addTag);
  const removeTag = useAppStore(s => s.removeTag);
  const removeCard = useAppStore(s => s.removeCard);
  const addFollowUp = useAppStore(s => s.addFollowUp);
  const completeFollowUp = useAppStore(s => s.completeFollowUp);

  const [showTagPicker, setShowTagPicker] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('');
  const [followUpContent, setFollowUpContent] = useState('');
  const [followUpMethod, setFollowUpMethod] = useState<string>('other');
  const [showFollowUpForm, setShowFollowUpForm] = useState(false);
  const [showAddRecordForm, setShowAddRecordForm] = useState(false);
  const [recordContent, setRecordContent] = useState('');
  const [recordMethod, setRecordMethod] = useState<string>('other');

  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [photos, setPhotos] = useState<ScenePhoto[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const card = useMemo(() => cards.find(c => c.id === id), [cards, id]);
  const cardTags = useMemo(() => tags.filter(t => t.cardId === id), [tags, id]);
  const cardFollowUps = useMemo(
    () => followUps.filter(f => f.cardId === id).sort((a, b) => b.createdAt - a.createdAt),
    [followUps, id],
  );

  const existingTagNames = useMemo(() => new Set(cardTags.map(t => t.name)), [cardTags]);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      const vns = await db.voiceNotes.where('cardId').equals(id).toArray();
      const sps = await db.scenePhotos.where('cardId').equals(id).toArray();
      setVoiceNotes(vns);
      setPhotos(sps);
    };
    loadData();
  }, [id]);

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleAddTag = (preset: { name: string; color: string }) => {
    if (!id || existingTagNames.has(preset.name)) return;
    const newTag: Tag = {
      id: `tag_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      cardId: id,
      name: preset.name,
      color: preset.color,
      isPreset: true,
    };
    addTag(newTag);
    setShowTagPicker(false);
  };

  const handleRemoveTag = (tagId: string) => {
    removeTag(tagId);
  };

  const handleDelete = async () => {
    if (!id) return;
    await removeCard(id);
    navigate(-1);
  };

  const handleAddFollowUp = () => {
    if (!id || !followUpContent.trim()) return;
    const remindAt = followUpDate && followUpTime
      ? new Date(`${followUpDate}T${followUpTime}`).getTime()
      : null;
    const record: FollowUpRecord = {
      id: `fu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      cardId: id,
      content: followUpContent.trim(),
      method: followUpMethod as FollowUpRecord['method'],
      remindAt,
      isCompleted: false,
      createdAt: Date.now(),
    };
    addFollowUp(record);
    setFollowUpContent('');
    setFollowUpDate('');
    setFollowUpTime('');
    setFollowUpMethod('other');
    setShowFollowUpForm(false);
  };

  const handleAddRecord = () => {
    if (!id || !recordContent.trim()) return;
    const record: FollowUpRecord = {
      id: `fu_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      cardId: id,
      content: recordContent.trim(),
      method: recordMethod as FollowUpRecord['method'],
      remindAt: null,
      isCompleted: true,
      createdAt: Date.now(),
    };
    addFollowUp(record);
    setRecordContent('');
    setRecordMethod('other');
    setShowAddRecordForm(false);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingDuration(0);
    recordingTimerRef.current = setInterval(() => {
      setRecordingDuration(prev => {
        if (prev >= 30) {
          handleStopRecording();
          return 30;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleStopRecording = async () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (isRecording && id) {
      const newNote: VoiceNote = {
        id: `vn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        cardId: id,
        audioData: null,
        duration: recordingDuration,
        createdAt: Date.now(),
      };
      await db.voiceNotes.add(newNote);
      setVoiceNotes(prev => [...prev, newNote]);
    }
    setIsRecording(false);
    setRecordingDuration(0);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageData = event.target?.result as string;
      const newPhoto: ScenePhoto = {
        id: `sp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        cardId: id,
        imageData,
        createdAt: Date.now(),
      };
      await db.scenePhotos.add(newPhoto);
      setPhotos(prev => [...prev, newPhoto]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeletePhoto = async (photoId: string) => {
    await db.scenePhotos.delete(photoId);
    setPhotos(prev => prev.filter(p => p.id !== photoId));
  };

  const togglePlayVoice = (noteId: string) => {
    setPlayingId(prev => prev === noteId ? null : noteId);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const getInitials = (name: string) => name.slice(0, 1);

  const getMethodLabel = (method: string) => {
    const found = COMMUNICATION_METHODS.find(m => m.key === method);
    return found?.label || '其他';
  };

  if (!card) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA]">
        <div className="text-center">
          <p className="text-navy-400 mb-4">名片未找到</p>
          <button
            onClick={() => navigate(-1)}
            className="text-champagne-500 font-medium"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] page-container">
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-navy-50">
        <div className="flex items-center justify-between h-12 px-4">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 flex items-center justify-center -ml-1"
          >
            <ArrowLeft className="w-5 h-5 text-navy-500" />
          </button>
          <h1 className="text-base font-semibold text-navy-500">名片详情</h1>
          <button className="w-8 h-8 flex items-center justify-center -mr-1">
            <Share2 className="w-5 h-5 text-navy-400" />
          </button>
        </div>
      </div>

      <div className="px-4 pt-4 pb-4 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative bg-white rounded-2xl card-shadow overflow-hidden card-texture"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-champagne-100/40 to-transparent rounded-bl-full" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-navy-50/30 to-transparent rounded-tr-full" />
          <div className="relative p-5">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl navy-gradient flex items-center justify-center shrink-0 gold-glow">
                <span className="text-lg font-bold text-champagne-300">
                  {getInitials(card.name)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-navy-500 truncate">{card.name}</h2>
                <p className="text-sm text-champagne-600 font-medium truncate">{card.title}</p>
                <p className="text-xs text-navy-300 mt-0.5 truncate">{card.company}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-navy-500">
                <Phone className="w-3.5 h-3.5 text-champagne-500 shrink-0" />
                <span>{card.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-navy-500">
                <MessageCircle className="w-3.5 h-3.5 text-champagne-500 shrink-0" />
                <span>{card.wechat}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-navy-500">
                <Mail className="w-3.5 h-3.5 text-champagne-500 shrink-0" />
                <span className="truncate">{card.email}</span>
              </div>
            </div>
            {card.exchangeEvent && (
              <div className="mt-3 pt-3 border-t border-navy-50">
                <div className="flex items-center gap-1.5 text-xs text-navy-300">
                  <Calendar className="w-3 h-3" />
                  <span>{card.exchangeEvent}</span>
                  <span className="mx-1">·</span>
                  <span>{formatTime(card.exchangeTime)}</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-2xl card-shadow p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy-500">标签</h3>
            <button
              onClick={() => setShowTagPicker(!showTagPicker)}
              className="w-7 h-7 rounded-full bg-champagne-50 flex items-center justify-center"
            >
              <Plus className="w-4 h-4 text-champagne-600" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {cardTags.map(tag => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium group"
                style={{ backgroundColor: `${tag.color}15`, color: tag.color }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
                <button
                  onClick={() => handleRemoveTag(tag.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {cardTags.length === 0 && (
              <span className="text-xs text-navy-300">暂无标签</span>
            )}
          </div>
          <AnimatePresence>
            {showTagPicker && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-navy-50 grid grid-cols-2 gap-2">
                  {PRESET_TAGS.map(preset => {
                    const alreadyAdded = existingTagNames.has(preset.name);
                    return (
                      <button
                        key={preset.name}
                        onClick={() => handleAddTag(preset)}
                        disabled={alreadyAdded}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          alreadyAdded
                            ? 'bg-navy-50/50 text-navy-300 cursor-not-allowed'
                            : 'bg-navy-50 text-navy-500 active:bg-navy-100'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: preset.color }}
                        />
                        <span className="truncate">{preset.name}</span>
                        {alreadyAdded && <Check className="w-3 h-3 ml-auto shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="bg-white rounded-2xl card-shadow p-4"
        >
          <h3 className="text-sm font-semibold text-navy-500 mb-3">快捷操作</h3>
          <div className="grid grid-cols-4 gap-3">
            <a
              href={`tel:${card.phone}`}
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-green-50 active:bg-green-100 transition-colors"
            >
              <Phone className="w-5 h-5 text-green-600" />
              <span className="text-[10px] text-green-700 font-medium">拨打电话</span>
            </a>
            <button
              onClick={() => handleCopy(card.wechat, 'wechat')}
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-blue-50 active:bg-blue-100 transition-colors"
            >
              {copiedField === 'wechat' ? (
                <Check className="w-5 h-5 text-blue-600" />
              ) : (
                <Copy className="w-5 h-5 text-blue-600" />
              )}
              <span className="text-[10px] text-blue-700 font-medium">
                {copiedField === 'wechat' ? '已复制' : '复制微信'}
              </span>
            </button>
            <button
              onClick={() => handleCopy(card.email, 'email')}
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-purple-50 active:bg-purple-100 transition-colors"
            >
              {copiedField === 'email' ? (
                <Check className="w-5 h-5 text-purple-600" />
              ) : (
                <Mail className="w-5 h-5 text-purple-600" />
              )}
              <span className="text-[10px] text-purple-700 font-medium">
                {copiedField === 'email' ? '已复制' : '复制邮箱'}
              </span>
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-red-50 active:bg-red-100 transition-colors"
            >
              <Trash2 className="w-5 h-5 text-red-500" />
              <span className="text-[10px] text-red-600 font-medium">删除</span>
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-8"
              onClick={() => setShowDeleteConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={e => e.stopPropagation()}
                className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-xl"
              >
                <h3 className="text-base font-semibold text-navy-500 text-center mb-2">确认删除</h3>
                <p className="text-sm text-navy-300 text-center mb-5">
                  确定要删除「{card.name}」的名片吗？此操作不可撤销。
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-navy-50 text-navy-400 text-sm font-medium active:bg-navy-100 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium active:bg-red-600 transition-colors"
                  >
                    删除
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-2xl card-shadow p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy-500">语音备注</h3>
          </div>

          {isRecording ? (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50 mb-3">
              <button
                onClick={handleStopRecording}
                className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center shrink-0"
              >
                <Square className="w-4 h-4 text-white" />
              </button>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-sm text-red-600 font-medium">正在录音...</span>
                </div>
                <p className="text-xs text-red-400 mt-0.5">{formatDuration(recordingDuration)} / 0:30</p>
              </div>
            </div>
          ) : (
            <button
              onClick={handleStartRecording}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-champagne-50 text-champagne-600 text-sm font-medium active:bg-champagne-100 transition-colors mb-3"
            >
              <Mic className="w-4 h-4" />
              <span>添加语音备注</span>
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="audio/*" className="hidden" />

          {voiceNotes.length > 0 && (
            <div className="space-y-2">
              {voiceNotes.map(vn => (
                <div
                  key={vn.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-navy-50/50"
                >
                  <button
                    onClick={() => togglePlayVoice(vn.id)}
                    className="w-8 h-8 rounded-full bg-champagne-100 flex items-center justify-center shrink-0"
                  >
                    {playingId === vn.id ? (
                      <Pause className="w-3.5 h-3.5 text-champagne-600" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-champagne-600 ml-0.5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-navy-300" />
                      <span className="text-xs text-navy-400">{formatDuration(vn.duration)}</span>
                    </div>
                    {playingId === vn.id && (
                      <div className="mt-1.5 h-1 bg-champagne-100 rounded-full overflow-hidden">
                        <div className="h-full w-1/3 bg-champagne-500 rounded-full animate-pulse" />
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-navy-300 shrink-0">
                    {formatTime(vn.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="bg-white rounded-2xl card-shadow p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy-500">跟进提醒</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setShowAddRecordForm(!showAddRecordForm);
                  setShowFollowUpForm(false);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-50 text-navy-500 text-xs font-medium active:bg-navy-100 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>添加记录</span>
              </button>
              <button
                onClick={() => {
                  setShowFollowUpForm(!showFollowUpForm);
                  setShowAddRecordForm(false);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-champagne-50 text-champagne-600 text-xs font-medium active:bg-champagne-100 transition-colors"
              >
                <BellPlus className="w-3.5 h-3.5" />
                <span>添加提醒</span>
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showFollowUpForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mb-3 p-3 rounded-xl bg-navy-50/50 space-y-3">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="text-[10px] text-navy-300 mb-1 block">日期</label>
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={e => setFollowUpDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-navy-100 text-sm text-navy-500 focus:outline-none focus:border-champagne-400"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] text-navy-300 mb-1 block">时间</label>
                      <input
                        type="time"
                        value={followUpTime}
                        onChange={e => setFollowUpTime(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-navy-100 text-sm text-navy-500 focus:outline-none focus:border-champagne-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-navy-300 mb-1 block">沟通方式</label>
                    <div className="flex flex-wrap gap-1.5">
                      {COMMUNICATION_METHODS.map(method => {
                        const Icon = method.icon;
                        return (
                          <button
                            key={method.key}
                            onClick={() => setFollowUpMethod(method.key)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                              followUpMethod === method.key
                                ? 'bg-champagne-500 text-white'
                                : 'bg-white text-navy-400 border border-navy-100'
                            }`}
                          >
                            <Icon size={11} />
                            {method.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-navy-300 mb-1 block">内容</label>
                    <input
                      type="text"
                      value={followUpContent}
                      onChange={e => setFollowUpContent(e.target.value)}
                      placeholder="输入跟进内容..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-navy-100 text-sm text-navy-500 placeholder:text-navy-200 focus:outline-none focus:border-champagne-400"
                    />
                  </div>
                  <button
                    onClick={handleAddFollowUp}
                    disabled={!followUpContent.trim()}
                    className="w-full py-2 rounded-lg bg-champagne-500 text-white text-sm font-medium active:bg-champagne-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    添加提醒
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showAddRecordForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mb-3 p-3 rounded-xl bg-navy-50/50 space-y-3">
                  <div>
                    <label className="text-[10px] text-navy-300 mb-1 block">沟通方式</label>
                    <div className="flex flex-wrap gap-1.5">
                      {COMMUNICATION_METHODS.map(method => {
                        const Icon = method.icon;
                        return (
                          <button
                            key={method.key}
                            onClick={() => setRecordMethod(method.key)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                              recordMethod === method.key
                                ? 'bg-champagne-500 text-white'
                                : 'bg-white text-navy-400 border border-navy-100'
                            }`}
                          >
                            <Icon size={11} />
                            {method.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-navy-300 mb-1 block">跟进记录</label>
                    <textarea
                      value={recordContent}
                      onChange={e => setRecordContent(e.target.value)}
                      placeholder="输入跟进内容..."
                      rows={3}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-navy-100 text-sm text-navy-500 placeholder:text-navy-200 focus:outline-none focus:border-champagne-400 resize-none"
                    />
                  </div>
                  <button
                    onClick={handleAddRecord}
                    disabled={!recordContent.trim()}
                    className="w-full py-2 rounded-lg bg-navy-500 text-white text-sm font-medium active:bg-navy-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    保存记录
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {cardFollowUps.length > 0 ? (
            <div className="space-y-0">
              {cardFollowUps.map((fu, idx) => (
                <div key={fu.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                        fu.isCompleted ? 'bg-green-400' : fu.remindAt && fu.remindAt < Date.now() ? 'bg-red-400' : 'bg-champagne-500'
                      }`}
                    />
                    {idx < cardFollowUps.length - 1 && (
                      <div className="w-px flex-1 bg-navy-100 my-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                        fu.isCompleted ? 'bg-green-50 text-green-600' : 'bg-champagne-50 text-champagne-600'
                      }`}>
                        {getMethodLabel(fu.method)}
                      </span>
                      {!fu.isCompleted && (
                        <button
                          onClick={() => completeFollowUp(fu.id)}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-navy-50 text-navy-400 font-medium"
                        >
                          标记完成
                        </button>
                      )}
                    </div>
                    <p className={`text-sm ${fu.isCompleted ? 'text-navy-300' : 'text-navy-500'}`}>
                      {fu.content}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Clock className="w-3 h-3 text-navy-300" />
                      <span className="text-[10px] text-navy-300">
                        {fu.remindAt ? `提醒: ${formatTime(fu.remindAt)}` : `记录于 ${formatTime(fu.createdAt)}`}
                      </span>
                    </div>
                    {fu.isCompleted && (
                      <span className="inline-block mt-1 text-[10px] text-green-600 font-medium">已完成</span>
                    )}
                    {!fu.isCompleted && fu.remindAt && fu.remindAt < Date.now() && (
                      <span className="inline-block mt-1 text-[10px] text-red-500 font-medium">已过期</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-navy-300">暂无跟进记录</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-white rounded-2xl card-shadow p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-navy-500">现场照片</h3>
          </div>
          <button
            onClick={() => photoInputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-champagne-50 text-champagne-600 text-sm font-medium active:bg-champagne-100 transition-colors mb-3"
          >
            <Camera className="w-4 h-4" />
            <span>添加现场照片</span>
          </button>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map(photo => (
                <div key={photo.id} className="relative group aspect-square rounded-xl overflow-hidden">
                  <img
                    src={photo.imageData}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <XCircle className="w-4 h-4 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
