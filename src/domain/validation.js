export const stationStatuses = ['Available', 'Under Maintenance', 'Unavailable'];
const genders = ['Female', 'Male', 'Other', 'Prefer not to say'];
const text = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max && !/[\x00-\x1f\x7f]/.test(v) ? v.trim() : null;
export function validateProfile(f) {
    const name = text(f.name, 60), phone = typeof f.phone === 'string' ? f.phone.trim() : '', age = Number(f.age), avatar = Number(f.avatar);
    if (!name || !(/^(?:01[3-9]\d{8}|\+8801[3-9]\d{8})$/).test(phone) || !Number.isInteger(age) || age < 10 || age > 120 || !genders.includes(f.gender) || !Number.isInteger(avatar) || avatar < 0 || avatar > 3)
        return null;
    return { name, phone, age, gender: f.gender, avatar };
}
export function validateStation(f) {
    const name = text(f.name, 35), type = text(f.type, 40), reason = typeof f.reason === 'string' ? f.reason.trim() : '';
    if (!name || !type || !stationStatuses.includes(f.status) || reason.length > 150 || /[\x00-\x1f\x7f]/.test(reason))
        return null;
    return { name, type, status: f.status, reason: f.status === 'Under Maintenance' ? reason : '' };
}
