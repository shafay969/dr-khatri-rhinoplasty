import { useLocation } from 'react-router-dom';
import { business } from '../../data/business';
import { WHATSAPP_URL } from '../../data/contact';
import { PhoneIcon, WhatsAppIcon } from '../ui/ContactIcons';

export default function WhatsAppButton() {
  const { pathname } = useLocation();
  return <>
    {pathname !== '/booking' && <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" id="floating-whatsapp-btn" className="desktop-contact-link"><WhatsAppIcon />WhatsApp</a>}
    <nav aria-label="Quick contact" id="mobile-contact-bar" className="mobile-contact-bar">
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mobile-whatsapp"><WhatsAppIcon />WhatsApp</a>
      <a href={`tel:${business.telephone}`} className="mobile-call"><PhoneIcon />Call</a>
    </nav>
  </>;
}
