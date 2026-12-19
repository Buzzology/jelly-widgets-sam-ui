import { EnumWidgetId } from '../../@types/Widget';

export function readPreference(key: string): unknown {
    try {
        return JSON.parse(localStorage.getItem('testerwidgets.' + key) ?? 'null');
    } catch {
        return null;
    }
}

export function savePreference(key: string, value: unknown) {
    try {
        localStorage.setItem('testerwidgets.' + key, JSON.stringify(value));
        return true;
    } catch {
        return false;
    }
}

const recentKey = 'recent.v1';

export function recentWidgets(): EnumWidgetId[] {
    const saved = readPreference(recentKey);
    if (!Array.isArray(saved)) return [];
    const valid = saved.filter(id => Object.values(EnumWidgetId).includes(id));
    return Array.from(new Set(valid)).slice(0, 5);
}

export function rememberWidget(id: EnumWidgetId) {
    savePreference(recentKey, [id, ...recentWidgets().filter(other => other !== id)].slice(0, 5));
}
