export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  readTime: string;
  order: number;
  /** Social preview image; falls back to the site-wide one */
  ogImage?: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'seq2seq',
    title: 'Sequence-to-Sequence Models',
    date: 'Jan 2026',
    description: 'Understanding the foundation of neural machine translation and how encoder-decoder architectures transformed NLP.',
    tags: ['Deep Learning', 'NLP', 'Foundations'],
    readTime: '8 min',
    order: 1
  },
  {
    slug: 'bahdanau_explained',
    title: 'Bahdanau Attention Mechanism',
    date: 'Jan 2026',
    description: 'The breakthrough that taught neural networks to focus - exploring the first attention mechanism in seq2seq models.',
    tags: ['Deep Learning', 'Attention', 'NMT'],
    readTime: '12 min',
    order: 2
  },
  {
    slug: 'luong_explained',
    title: 'Luong Attention: Global vs Local',
    date: 'Jan 2026',
    description: 'Simplified attention mechanisms that improved efficiency while maintaining translation quality.',
    tags: ['Deep Learning', 'Attention', 'Optimization'],
    readTime: '10 min',
    order: 3
  },
  {
    slug: 'self_attention_explained',
    title: 'Self-Attention: The Paradigm Shift',
    date: 'Feb 2026',
    description: 'How self-attention eliminated recurrence and enabled the Transformer revolution.',
    tags: ['Deep Learning', 'Transformers', 'Architecture'],
    readTime: '15 min',
    order: 4
  },
  {
    slug: 'transformer_explained',
    title: 'Attention is All You Need: Transformers',
    date: 'Feb 2026',
    description: 'The complete architecture that changed everything - from positional encoding to multi-head attention.',
    tags: ['Deep Learning', 'Transformers', 'Foundation Models'],
    readTime: '20 min',
    order: 5
  },
  {
    slug: 'swe_rl_grpo',
    title: 'SWE-RL: Teaching LLMs to Fix Real Software with RL',
    date: 'Aug 2026',
    description: 'How GRPO trains a policy LLM to repair real GitHub issues — the full objective built up with one running example, and how this recipe became the industry default.',
    tags: ['Reinforcement Learning', 'GRPO', 'Code Models'],
    readTime: '18 min',
    order: 6
  },
  {
    slug: 'xtron_self_evolving_harness',
    title: 'Xtron: Building a Self-Evolving Coding Harness',
    date: 'Dec 2026',
    description: 'Early results from a self-evolving harness that learns from its own logs, still a work in progress. The learner has proven nothing yet; one fixed rule, shortening long chats at 200k tokens, cut the biggest session cost by about 53%.',
    tags: ['Agents', 'Harness Engineering', 'Work in Progress'],
    readTime: '9 min',
    order: 7,
    ogImage: '/blog-images/xtron-og.png'
  },
  {
    slug: 'voice_finetune',
    title: 'I Fine-Tuned a Model to Speak Like Me',
    date: 'Dec 2026',
    description: 'Training a LoRA on 23 minutes of my own voice until it no longer needed a reference clip: the data, the accent problem, an eval that agrees with my ears, and the API.',
    tags: ['Voice', 'Fine-Tuning', 'LoRA'],
    readTime: '8 min',
    order: 8,
    ogImage: '/blog-images/voice-finetune-og.png'
  }
];
