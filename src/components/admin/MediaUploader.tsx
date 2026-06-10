// src/components/admin/MediaUploader.tsx — Client-side media management
// No server upload — uses external URL input or base64 embedding for small images
import React, { useState } from 'react';
import type { Course } from '@/types';

interface MediaUploaderProps {
  courses: Course[];
  onCoursesChange: (courses: Course[]) => void;
}

const SECTION_LABELS: Record<string, string> = {
  requirements: '教学要求',
  background: '曲目背景',
  appreciation: '曲目赏析',
  practice: '曲目练习',
};

function isImage(name: string) {
  return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(name);
}

function isVideo(name: string) {
  return /\.(mp4|mov|avi|webm)$/i.test(name);
}

export default function MediaUploader({ courses, onCoursesChange }: MediaUploaderProps) {
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [targetCourseId, setTargetCourseId] = useState(courses[0]?.id ?? '');
  const [targetChapterId, setTargetChapterId] = useState(courses[0]?.chapters[0]?.id ?? '');
  const [targetSection, setTargetSection] = useState('requirements');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [fileMode, setFileMode] = useState<'url' | 'base64'>('url');
  const [base64Name, setBase64Name] = useState('');

  const handleUrlAdd = () => {
    setError('');
    setMsg('');
    if (!url.trim()) { setError('请输入媒体链接'); return; }
    if (!targetCourseId || !targetChapterId) { setError('请选择目标课程和章节'); return; }

    const name = fileName.trim() || url.split('/').pop()?.split('?')[0] || 'file';
    const fileType: 'image' | 'video' = isVideo(name) ? 'video' : 'image';

    const updated = courses.map(course => {
      if (course.id !== targetCourseId) return course;
      return {
        ...course,
        chapters: course.chapters.map(ch => {
          if (ch.id !== targetChapterId) return ch;
          if (fileType === 'image') {
            return { ...ch, images: [...ch.images, url.trim()] };
          } else {
            return { ...ch, videos: [...ch.videos, url.trim()] };
          }
        }),
      };
    });
    onCoursesChange(updated);
    setMsg(`已添加到「${courses.find(c => c.id === targetCourseId)?.name ?? ''}」→「${SECTION_LABELS[targetSection]}」`);
    setUrl('');
    setFileName('');
    setTimeout(() => setMsg(''), 4000);
  };

  const handleBase64File = (fileList: FileList | null) => {
    setError('');
    setMsg('');
    if (!fileList?.length) return;
    if (!targetCourseId || !targetChapterId) { setError('请选择目标课程和章节'); return; }

    const file = fileList[0];
    setBase64Name(file.name);

    // Warn for large files
    if (file.size > 5 * 1024 * 1024) {
      setError('⚠ 文件超过 5MB，建议使用外部 URL 代替（嵌在 JSON 中会导致数据过大）');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const name = file.name;
      const fileType: 'image' | 'video' = isVideo(name) ? 'video' : 'image';

      const updated = courses.map(course => {
        if (course.id !== targetCourseId) return course;
        return {
          ...course,
          chapters: course.chapters.map(ch => {
            if (ch.id !== targetChapterId) return ch;
            if (fileType === 'image') {
              return { ...ch, images: [...ch.images, dataUrl] };
            } else {
              return { ...ch, videos: [...ch.videos, dataUrl] };
            }
          }),
        };
      });
      onCoursesChange(updated);
      setMsg(`已嵌入「${name}」→「${SECTION_LABELS[targetSection]}」（记得保存！）`);
      setBase64Name('');
      setTimeout(() => setMsg(''), 6000);
    };
    reader.onerror = () => setError('读取文件失败');
    reader.readAsDataURL(file);
  };

  const courseOptions = courses.map(c => ({ value: c.id, label: c.name }));
  const chapterOptions = courses
    .find(c => c.id === targetCourseId)?.chapters
    .map(ch => ({ value: ch.id, label: ch.title })) ?? [];

  const sectionOptions = [
    { value: 'requirements', label: '教学要求' },
    { value: 'background', label: '曲目背景' },
    { value: 'appreciation', label: '曲目赏析' },
    { value: 'practice', label: '曲目练习' },
  ];

  const selectTarget = (
    <div className="grid grid-cols-3 gap-3 mb-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">选择课程</label>
        <select className="admin-input text-sm py-1.5" value={targetCourseId} onChange={e => {
          setTargetCourseId(e.target.value);
          const newChapters = courses.find(c => c.id === e.target.value)?.chapters;
          setTargetChapterId(newChapters?.[0]?.id ?? '');
        }}>
          {courseOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">选择章节</label>
        <select className="admin-input text-sm py-1.5" value={targetChapterId} onChange={e => setTargetChapterId(e.target.value)}>
          {chapterOptions.map(ch => <option key={ch.value} value={ch.value}>{ch.label}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">选择模块</label>
        <select className="admin-input text-sm py-1.5" value={targetSection} onChange={e => setTargetSection(e.target.value)}>
          {sectionOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="border-b pb-3" style={{ borderColor: '#008c8c' }}>
        <h2 className="text-base font-bold text-gray-800">素材管理</h2>
        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          通过外部 URL 引用媒体文件，或嵌入小图片（＜5MB）为 base64
        </p>
      </div>

      {selectTarget}

      {/* Mode toggle */}
      <div className="flex gap-2">
        {([
          { k: 'url' as const, l: '🔗 外部 URL' },
          { k: 'base64' as const, l: '📁 本地图片' },
        ]).map(m => (
          <button
            key={m.k}
            onClick={() => { setFileMode(m.k); setError(''); setMsg(''); }}
            style={{
              padding: '6px 16px', borderRadius: '4px', border: fileMode === m.k ? `2px solid ${'#008c8c'}` : '1px solid #d1d5db',
              background: fileMode === m.k ? '#e6f5f5' : '#fff', color: fileMode === m.k ? '#008c8c' : '#555',
              fontSize: '13px', cursor: 'pointer', fontWeight: fileMode === m.k ? 'bold' : 'normal',
            }}
          >
            {m.l}
          </button>
        ))}
      </div>

      {/* URL input */}
      {fileMode === 'url' && (
        <div>
          <div className="flex gap-2 mb-2">
            <input
              className="admin-input flex-1"
              placeholder="https://example.com/image.jpg 或 /uploads/photo.mp4"
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
            <input
              className="admin-input" style={{ width: '160px' }}
              placeholder="显示名称（可选）"
              value={fileName}
              onChange={e => setFileName(e.target.value)}
            />
          </div>
          <button
            onClick={handleUrlAdd}
            style={{ background: '#008c8c', color: '#fff', border: 'none', padding: '6px 20px', borderRadius: '4px', fontSize: '13px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            添加到章节
          </button>
          <p className="text-xs text-gray-400 mt-1">推荐：将文件上传到图床或 CDN，粘贴 URL 即可引用</p>
        </div>
      )}

      {/* Base64 file input */}
      {fileMode === 'base64' && (
        <div>
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/30 transition-colors"
            onClick={() => document.getElementById('base64-file-input')?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              handleBase64File(e.dataTransfer.files);
            }}
          >
            <input
              id="base64-file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => { handleBase64File(e.target.files); }}
            />
            <div className="text-2xl mb-1">📁</div>
            <div className="text-sm text-gray-600">{base64Name ? `已选择: ${base64Name}` : '点击选择图片 或 拖放图片到此处'}</div>
            <div className="text-xs text-gray-400 mt-1">仅支持图片 · 文件需小于 5MB</div>
          </div>
          <p className="text-xs text-amber-600 mt-1">⚠ 注意：图片会嵌入到 JSON 数据中，会使数据文件变大。正式使用建议用外部 URL 方式。</p>
        </div>
      )}

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2.5">{error}</div>
      )}
      {msg && (
        <div className="text-sm text-green-600 bg-green-50 border border-green-200 rounded px-3 py-2.5 flex items-center gap-1.5">
          <span className="text-base">✓</span> {msg}
        </div>
      )}

      {/* Existing media summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="text-sm font-medium text-blue-800 mb-2">使用说明</div>
        <ol className="text-sm text-blue-700 space-y-1.5 ml-5" style={{ listStyleType: 'decimal' }}>
          <li>选择目标课程、章节和模块</li>
          <li>输入外部 URL（推荐）或上传本地图片（5MB 以内）</li>
          <li>点击「添加到章节」将素材绑定到对应位置</li>
          <li>点击左侧「保存全部」按钮持久化到本地浏览器</li>
        </ol>
      </div>
    </div>
  );
}
