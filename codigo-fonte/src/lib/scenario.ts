import data from '../content/scenarios.json';
import type { Lang } from './types';
import { label } from './i18n';
export const scenarioStrategies = Object.keys(data);
export interface ScenarioInput { topic: string; tool: string; toolName: string; level: string; strategy: string; minutes: number }
export interface Scenario { title: string; phases: { min: number; name: string; text: string }[]; meta: string }
export function buildScenario(i: ScenarioInput, lang: Lang): Scenario {
  const tpl = (data as unknown as Record<string, [number, string, string, string, string][]>)[i.strategy] ?? data.invertida as never;
  const total = tpl.reduce((s, p) => s + p[0], 0);
  const topic = i.topic.trim() || (lang === 'pt' ? 'o tema escolhido' : 'the chosen topic');
  let mins = tpl.map((p) => Math.max(5, Math.round((p[0] / total) * i.minutes / 5) * 5));
  const big = mins.indexOf(Math.max(...mins)); mins[big] = Math.max(5, mins[big] + i.minutes - mins.reduce((a, b) => a + b, 0));
  const k = lang === 'pt' ? 1 : 3;
  return {
    title: `${label('strategies', i.strategy, lang)}: ${topic}`, meta: `${label('levels', i.level, lang)}, ${i.toolName}, ${mins.reduce((a, b) => a + b, 0)} min`,
    phases: tpl.map((p, n) => ({ min: mins[n], name: String(p[k]), text: String(p[k + 1]).replaceAll('{tema}', topic).replaceAll('{ferramenta}', i.toolName) })),
  };
}
export const scenarioText = (s: Scenario) => `${s.title}\n${s.meta}\n\n${s.phases.map((p, i) => `${i + 1}. ${p.name} (${p.min} min)\n${p.text}`).join('\n\n')}`;
