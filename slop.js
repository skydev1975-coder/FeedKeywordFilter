// AI-slop detector (Pro). Runs only on this device: no AI model, no network.
// It scores text by the stock phrases and layout tricks that AI-written posts
// lean on. One hit means nothing; several together push the score up.
const FKFSlop = (() => {
  'use strict';

  // [pattern, points]
  const PHRASES = [
    // classic chatbot words
    [/\bdelv(e|es|ing)\b/gi, 3],
    [/\btapestry\b/gi, 3],
    [/\btestament to\b/gi, 2],
    [/\bever[- ]evolving\b/gi, 2],
    [/\bin today'?s (fast[- ]paced|digital|modern|ever)/gi, 3],
    [/\bnavigat(e|ing) the (complexities|landscape|world)\b/gi, 3],
    [/\bin the realm of\b/gi, 2],
    [/\b(a )?myriad of\b/gi, 2],
    [/\bplethora\b/gi, 2],
    [/\bharness(ing)? the power\b/gi, 3],
    [/\bunlock(ing)? (the|your|new)\b/gi, 2],
    [/\bunleash(ing)?\b/gi, 2],
    [/\belevate your\b/gi, 2],
    [/\bgame[- ]?changer\b/gi, 2],
    [/\bseamless(ly)?\b/gi, 1],
    [/\bleverag(e|ing)\b/gi, 1],
    [/\brobust\b/gi, 1],
    [/\bpivotal\b/gi, 1],
    [/\bholistic\b/gi, 1],
    [/\bsynerg(y|ies)\b/gi, 1],
    [/\bcutting[- ]edge\b/gi, 1],
    [/\bgroundbreaking\b/gi, 1],
    [/\btransformative\b/gi, 1],
    [/\bembark(ing)? on\b/gi, 2],
    [/\bfoster(ing)?\b/gi, 1],
    [/\bempower(ing|s)?\b/gi, 1],
    [/\bresonat(e|es)\b/gi, 1],
    [/\bsupercharge\b/gi, 2],
    [/\blandscape\b/gi, 1],
    [/\bcrucial\b/gi, 1],
    [/\bmoreover\b/gi, 1],
    [/\bfurthermore\b/gi, 1],
    [/\bin conclusion\b/gi, 2],
    // chatbot manners
    [/\bit'?s (important|worth) (to note|noting|mentioning)\b/gi, 3],
    [/\bi hope this helps\b/gi, 3],
    [/\bgreat question\b/gi, 3],
    [/\bas an ai\b/gi, 4],
    [/\blanguage model\b/gi, 3],
    [/\blet'?s (dive|break it down|explore)\b/gi, 3],
    [/\bdive (deep )?into\b/gi, 2],
    [/\b(certainly|absolutely)!/gi, 2],
    // LinkedIn / engagement bait
    [/\bhere'?s (the thing|why|what i learned|the kicker)\b/gi, 2],
    [/\blet that sink in\b/gi, 3],
    [/\bthe (truth|reality) is\b/gi, 1],
    [/\b(agree|thoughts)\s*\?/gi, 2],
    [/\bisn'?t just\b|\bnot just about\b|\bit'?s not about\b/gi, 2],
    [/\bwhat do you think\?\s*$/gim, 1],
    [/\b(comment|drop) (a |an )?["']?\w+["']? (below|and i'?ll)/gi, 3],
    [/\brepost (if|to)\b/gi, 2]
  ];

  const EMOJI_MARKERS = /[🚀💡✨👇🔥📈✅🎯💪🙌👉⚡📌🧠]/gu;

  function score(raw) {
    const text = String(raw || '').replace(/\s+\n/g, '\n').trim();
    if (text.length < 120) return 0;           // too short to judge fairly
    let pts = 0;
    for (const [re, w] of PHRASES) {
      re.lastIndex = 0;
      const hits = (text.match(re) || []).length;
      if (hits) pts += w * Math.min(hits, 2);
    }
    const emojis = (text.match(EMOJI_MARKERS) || []).length;
    if (emojis >= 2) pts += Math.min(emojis, 6);
    const dashes = (text.match(/—/g) || []).length;
    if (dashes >= 2) pts += Math.min(dashes, 4);
    const hashtags = (text.match(/(^|\s)#[\p{L}\d_]{2,}/gu) || []).length;
    if (hashtags >= 3) pts += 2;
    // "Broetry": many one-line paragraphs
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length >= 6 && lines.filter(l => l.length < 70).length / lines.length > 0.7) pts += 2;
    // Bullet or emoji lists with bold-style headers ("Step 1:", "Key takeaway:")
    const listy = lines.filter(l => /^([-•*✅👉🔹▶]|\d+[.)])\s/u.test(l)).length;
    if (listy >= 3) pts += 1;
    // Long texts collect a few stock words by chance: scale down a little.
    const words = text.split(/\s+/).length;
    if (words > 400) pts = pts * (0.3 + 0.7 * 400 / words);
    return Math.round(pts);
  }

  return { score };
})();
