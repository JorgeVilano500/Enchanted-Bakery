import { serviceArea } from '@/content/en/common';
import { contact as t } from '@/content/en/contact';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_E164 } from '@/lib/contact';
import { Button } from './Button';
import { IvyCorners } from './IvyCorners';
import styles from './ContactDetails.module.css';

const { request } = t;
const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(request.emailSubject)}&body=${encodeURIComponent(request.emailBody)}`;
const icon = {
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '2.2',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function ContactDetails() {
  return (
    <section className={styles.contact}>
      <IvyCorners eager />
      <div className={`wrap ${styles.inner}`}>
        <div>
          <h1>{t.heading}</h1>
          <p>{t.intro}</p>
          <ul className={styles.info}>
            <li>
              <svg {...icon}>
                <rect x="5" y="11" width="38" height="26" rx="2" />
                <path d="M5 12l19 14 19-14M5 36l14-12M43 36L29 24" />
              </svg>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </li>
            <li>
              <svg {...icon}>
                <circle cx="24" cy="24" r="21" />
                <path d="M17 13c2 0 3 4 3 5s-2 2-2 3 4 7 8 8c1 0 2-2 3-2s5 1 5 3-2 5-5 5c-8 0-16-9-16-17 0-3 2-5 4-5z" />
              </svg>
              <a href={`tel:${CONTACT_PHONE_E164}`}>{CONTACT_PHONE}</a>
            </li>
          </ul>
          <p>{serviceArea}.</p>
        </div>
        <div className={styles.card}>
          <h2>{request.heading}</h2>
          <ul>
            {request.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Button href={mailto}>{request.button}</Button>
        </div>
      </div>
    </section>
  );
}
