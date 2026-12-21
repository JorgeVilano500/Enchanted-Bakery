import { designs } from '@/content/en/designs';
import { designsSection as t } from '@/content/en/home';
import { Button } from './Button';
import { DesignsCarousel } from './DesignsCarousel';
import styles from './DesignsSection.module.css';

export function DesignsSection() {
  return (
    <section className={`${styles.designs} band`}>
      <div className="wrap">
        <h2>{t.heading}</h2>
        <p className="sub">{t.sub}</p>
        <DesignsCarousel designs={designs} />
        <div className={styles.view}>
          <Button href={t.viewAll.href}>{t.viewAll.label}</Button>
        </div>
        <p className="note">{t.note}</p>
      </div>
    </section>
  );
}
