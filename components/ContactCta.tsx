import { contactCta } from '@/content/en/home';
import { Button, ButtonGroup } from './Button';
import styles from './ContactCta.module.css';

export function ContactCta() {
  return (
    <section className={`${styles.cta} band`}>
      <div className="wrap">
        <h2>{contactCta.heading}</h2>
        <p>{contactCta.body}</p>
        <ButtonGroup center>
          <Button href={contactCta.button.href}>{contactCta.button.label}</Button>
        </ButtonGroup>
      </div>
    </section>
  );
}
