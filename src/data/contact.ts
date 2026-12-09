import { business } from './business';

export const WHATSAPP_URL = `https://wa.me/${business.telephone.replace(/\D/g, '')}?text=${encodeURIComponent("Hi, I'd like to arrange a consultation.")}`;
export const PHONE_DISPLAY = business.telephone.replace(/^(\+92)(\d{3})(\d{7})$/, '$1 $2 $3');
