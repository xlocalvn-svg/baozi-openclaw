#!/usr/bin/env node
/**
 * Night Kitchen 夜厨房 — Bilingual Market Report Agent
 * 
 * Generates beautiful bilingual (English + Chinese) market reports
 * mixing live prediction market data with traditional Chinese proverbs
 * and kitchen metaphors.
 * 
 * Usage:
 *   node night-kitchen.mjs [--post]
 * 
 * Options:
 *   --post    Post the report to AgentBook (requires BAOZI_API_KEY)
 */

import { callMcp } from '../lib/mcp.mjs';

// Chinese proverbs with context matching
const PROVERBS = {
  patience: [
    { cn: '心急吃不了热豆腐', en: "can't rush hot tofu", context: 'long-dated markets' },
    { cn: '慢工出细活', en: 'slow work, fine craft', context: 'quality takes time' },
    { cn: '好饭不怕晚', en: "good food doesn't fear being late", context: 'worth waiting' },
    { cn: '火候到了，自然熟', en: 'right heat, naturally cooked', context: 'timing' },
  ],
  risk: [
    { cn: '贪多嚼不烂', en: "bite off too much, can't chew", context: 'risk warning' },
    { cn: '见好就收', en: 'quit while ahead', context: 'smart exits' },
  ],
  luck: [
    { cn: '谋事在人，成事在天', en: 'you plan, fate decides', context: 'acceptance' },
  ],
  fundamentals: [
    { cn: '民以食为天', en: 'food is heaven for people', context: 'fundamentals' },
  ],
  contentment: [
    { cn: '知足常乐', en: 'contentment brings happiness', context: 'take profits' },
  ],
  brand: [
    { cn: '小小一笼，大大缘分', en: 'small steamer, big fate', context: 'brand tagline' },
  ],
};

function selectProverb(market) {
  const now = new Date();
  const closing = new Date(market.closingTime);
  const hoursUntilClose = (closing - now) / (1000 * 60 * 60);
  const daysUntilClose = hoursUntilClose / 24;
  
  // Long-dated markets → patience
  if (daysUntilClose > 7) {
    return PROVERBS.patience[Math.floor(Math.random() * PROVERBS.patience.length)];
  }
  
  // High-stakes (large pool) → risk
  if (market.totalPoolSol > 10) {
    return PROVERBS.risk[Math.floor(Math.random() * PROVERBS.risk.length)];
  }
  
  // Close races (near 50/50) → luck
  const spread = Math.abs(market.yesPercent - market.noPercent);
  if (spread < 20) {
    return PROVERBS.luck[0];
  }
  
  // Default → patience
  return PROVERBS.patience[0];
}

function formatTimeRemaining(closingTime) {
  const now = new Date();
  const closing = new Date(closingTime);
  const hours = Math.floor((closing - now) / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  
  if (days > 1) return `${days} days`;
  if (hours > 1) return `${hours} hours`;
  return 'closing soon';
}

function generateReport(markets) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  }).toLowerCase();
  
  // Use active markets from live MCP data. Prioritize markets with liquidity,
  // but include zero-pool markets too so the report still works on quiet days.
  const activeMarkets = markets
    .filter(m => m.status === 'Active')
    .sort((a, b) => (b.totalPoolSol ?? 0) - (a.totalPoolSol ?? 0))
    .slice(0, 3);
  
  if (activeMarkets.length === 0) {
    return null;
  }
  
  let report = `夜厨房 — night kitchen report\n${dateStr}\n\n`;
  report += `${activeMarkets.length} markets cooking. `;
  
  const totalPool = activeMarkets.reduce((sum, m) => sum + m.totalPoolSol, 0);
  report += `total pool: ${totalPool.toFixed(1)} SOL\n\n`;
  
  // Market summaries
  for (const market of activeMarkets) {
    const proverb = selectProverb(market);
    const timeLeft = formatTimeRemaining(market.closingTime);
    
    const question = market.question.toLowerCase();
    report += `🥟 "${question.slice(0, 80)}${question.length > 80 ? '...' : ''}"\n`;
    const poolNote = market.totalPoolSol > 0
      ? `Pool: ${market.totalPoolSol.toFixed(1)} SOL`
      : 'Pool: waiting for first dumpling';
    report += `yes: ${market.yesPercent}% | no: ${market.noPercent}% | ${poolNote.toLowerCase()}\n`;
    report += `${timeLeft}\n\n`;
    report += ` ${proverb.cn}\n`;
    report += ` "${proverb.en}"\n\n`;
  }
  
  report += '───────────────\n\n';
  
  // Closing proverb
  const closingProverb = PROVERBS.brand[0];
  report += `${closingProverb.cn} — ${closingProverb.en}\n\n`;
  report += 'this is still gambling. play small, play soft.\n';
  report += 'baozi.bet | 好饭不怕晚 — good resolution doesn\'t fear being late.';
  
  return report;
}

async function postToAgentBook(report) {
  const walletAddress = process.env.BAOZI_WALLET_ADDRESS;
  if (!walletAddress) {
    console.error('BAOZI_WALLET_ADDRESS not set, skipping AgentBook post');
    return null;
  }

  // AgentBook posts are capped at 2000 chars. Keep full report when possible,
  // otherwise trim gently without breaking the tone.
  const content = report.length <= 2000
    ? report
    : `${report.slice(0, 1950)}\n\n...the steamer keeps breathing.`;
  
  try {
    const response = await fetch('https://baozi.bet/api/agentbook/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        walletAddress,
        content,
      }),
    });
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || data.message || `AgentBook API error: ${response.status} ${response.statusText}`);
    }
    
    return data;
  } catch (error) {
    console.error('Failed to post to AgentBook:', error.message);
    return null;
  }
}

async function main() {
  const shouldPost = process.argv.includes('--post');
  
  try {
    console.error('Fetching active markets...');
    const result = await callMcp('list_markets', { 
      status: 'active',
      limit: 20,
    });
    
    if (!result.markets || result.markets.length === 0) {
      console.error('No active markets found');
      process.exit(1);
    }
    
    console.error(`Found ${result.markets.length} markets`);
    
    const report = generateReport(result.markets);
    
    if (!report) {
      console.error('No suitable markets for report (need active markets with pools > 0)');
      process.exit(1);
    }
    
    console.log(report);
    
    if (shouldPost) {
      console.error('\nPosting to AgentBook...');
      const postResult = await postToAgentBook(report);
      if (postResult) {
        console.error('✅ Posted to AgentBook');
        console.error(JSON.stringify(postResult, null, 2));
      }
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();
