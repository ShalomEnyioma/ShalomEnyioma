import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../brand';
import type { Caption, ChatTurn } from '../types';

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// One chat bubble. "you" bubbles are red on the right; "ai" bubbles are grey on the left
// and stream in word by word as they are spoken.
const Bubble: React.FC<{ turn: ChatTurn; words: Caption[]; t: number; font: number; side: 'you' | 'ai' }> = ({
  turn,
  words,
  t,
  font,
  side,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - Math.round(turn.start * fps), fps, config: { damping: 15, stiffness: 180 } });
  const you = side === 'you';
  const shown = you ? turn.text : words.filter((w) => w.start <= t).map((w) => w.text).join(' ') || '…';
  return (
    <div
      style={{
        alignSelf: you ? 'flex-end' : 'flex-start',
        maxWidth: '82%',
        display: 'flex',
        gap: font * 0.35,
        alignItems: 'flex-end',
        flexDirection: you ? 'row-reverse' : 'row',
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [font, 0])}px) scale(${interpolate(s, [0, 1], [0.92, 1])})`,
        transformOrigin: you ? 'bottom right' : 'bottom left',
      }}
    >
      {!you && (
        <div
          style={{
            flexShrink: 0,
            width: font * 1.35,
            height: font * 1.35,
            borderRadius: font,
            background: BRAND.ink,
            color: BRAND.white,
            fontWeight: 900,
            fontSize: font * 0.6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          AI
        </div>
      )}
      <div
        style={{
          background: you ? BRAND.red : '#F1F1F1',
          color: you ? BRAND.white : BRAND.ink,
          fontWeight: you ? 800 : 700,
          fontSize: font,
          lineHeight: 1.25,
          padding: `${font * 0.45}px ${font * 0.65}px`,
          borderRadius: font * 0.9,
          borderBottomRightRadius: you ? font * 0.2 : font * 0.9,
          borderBottomLeftRadius: you ? font * 0.9 : font * 0.2,
          boxShadow: you ? '0 10px 26px rgba(225,29,46,0.28)' : 'none',
        }}
      >
        {shown}
      </div>
    </div>
  );
};

// A chat window that replaces the presenter when a video is a conversation.
// p = 1 in the bottom-third stage frame, 0 when it fills the screen.
export const ChatPanel: React.FC<{ turns: ChatTurn[]; words: Caption[]; t: number; p: number; aiName: string; zoom?: number }> = ({
  turns,
  words,
  t,
  p,
  aiName,
  zoom = 1,
}) => {
  const font = lerp(60, 36, p);
  const visible = turns.filter((tr) => tr.start <= t);
  const speaking = turns.find((tr) => tr.speaker === 'ai' && t >= tr.start && t < tr.end);
  return (
    <div style={{ position: 'absolute', inset: 0, background: BRAND.white, fontFamily: BRAND.font, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: `${lerp(250, 22, p)}px ${lerp(60, 34, p)}px ${lerp(26, 18, p)}px`,
          borderBottom: `2px solid ${BRAND.cardBorder}`,
        }}
      >
        <div style={{ width: lerp(26, 18, p), height: lerp(26, 18, p), borderRadius: 20, background: BRAND.red }} />
        <div style={{ fontWeight: 900, fontSize: lerp(52, 34, p), color: BRAND.ink }}>{aiName}</div>
        <div style={{ marginLeft: 'auto', fontWeight: 700, fontSize: lerp(34, 24, p), color: BRAND.muted }}>
          {speaking ? 'typing…' : 'online'}
        </div>
      </div>
      {/* Outer box clips, inner box zooms, so a punch-in never covers the header bar. */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: font * 0.5,
          padding: `${font * 0.5}px ${lerp(140, 30, p)}px ${lerp(440, 30, p)}px ${lerp(50, 30, p)}px`,
          transform: `scale(${zoom})`,
          transformOrigin: '50% 80%',
        }}
      >
        {visible.map((tr, i) => (
          <Bubble
            key={i}
            turn={tr}
            t={t}
            font={font}
            side={tr.speaker}
            words={words.filter((w) => w.start >= tr.start - 0.01 && w.start < tr.end)}
          />
        ))}
      </div>
      </div>
    </div>
  );
};
