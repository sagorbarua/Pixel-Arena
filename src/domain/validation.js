export const stationStatuses = ['Available', 'Under Maintenance', 'Unavailable'];
export const genderOptions = ['Female', 'Male', 'Other', 'Prefer not to say'];
function cleanText(value, maxLength) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > maxLength || /[\x00-\x1f\x7f]/.test(value)) return null;
    return trimmed;
}
export function validateProfile(fields) {
    const name = cleanText(fields.name, 60);
    const phone = typeof fields.phone === 'string' ? fields.phone.trim() : '';
    const age = Number(fields.age);
    const avatar = Number(fields.avatar);
    const validPhone = /^(?:01[3-9]\d{8}|\+8801[3-9]\d{8})$/.test(phone);
    const validAge = Number.isInteger(age) && age >= 10 && age <= 120;
    const validAvatar = Number.isInteger(avatar) && avatar >= 0 && avatar <= 3;
    if (!name || !validPhone || !validAge || !genderOptions.includes(fields.gender) || !validAvatar) {
        return null;
    }
    return { name, phone, age, gender: fields.gender, avatar };
}
export function validateStation(fields) {
    const name = cleanText(fields.name, 35);
    const type = cleanText(fields.type, 40);
    const reason = typeof fields.reason === 'string' ? fields.reason.trim() : '';
    if (!name || !type || !stationStatuses.includes(fields.status) || reason.length > 150 || /[\x00-\x1f\x7f]/.test(reason)) {
        return null;
    }
    return { name, type, status: fields.status, reason: fields.status === 'Under Maintenance' ? reason : '' };
}

export function validateGuest(fields) {
    const name = cleanText(fields.guestName, 60);
    const phone = typeof fields.guestPhone === 'string' ? fields.guestPhone.trim() : '';
    if (!name || (phone && !/^(?:01[3-9]\d{8}|\+8801[3-9]\d{8})$/.test(phone))) return null;
    return { name, phone };
}
