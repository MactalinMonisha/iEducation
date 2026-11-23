import useSEO from '../hooks/useSEO';
import { PageHero, EnquiryForm } from '../components/Common';
import { CONTACT } from '../data/content';
import { waLink } from '../utils';

export default function Contact() {
  useSEO('Contact Us', 'Contact iEducation for domestic and international admission guidance. Call, WhatsApp, email or visit our Chennai office.');
  return (
    <>
      <PageHero eyebrow="Contact & support" title="We’re here to help" intro="Reach us by phone, WhatsApp or email — or send a message and a counsellor will get back within one working day." />
      <section className="section">
        <div className="container two-col">
          <div className="contact-list">
            <div className="contact-item"><span aria-hidden>📞</span><div><h3>Call us</h3><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a><p className="muted small">{CONTACT.hours}</p></div></div>
            <div className="contact-item"><span aria-hidden>💬</span><div><h3>WhatsApp</h3><a href={waLink(CONTACT.whatsapp, 'Hi iEducation, I need admission guidance.')} target="_blank" rel="noreferrer">Chat with an advisor</a></div></div>
            <div className="contact-item"><span aria-hidden>✉️</span><div><h3>Email</h3><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></div></div>
            <div className="contact-item"><span aria-hidden>📍</span><div><h3>Visit</h3><p>{CONTACT.address}</p></div></div>
            <iframe title="iEducation office map" className="map" loading="lazy" src="https://www.google.com/maps?q=Anna+Salai+Chennai&output=embed" />
          </div>
          <EnquiryForm title="Send us a message" type="contact" submitLabel="Send message" />
        </div>
      </section>
    </>
  );
}
