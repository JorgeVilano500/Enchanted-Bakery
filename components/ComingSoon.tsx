import Image from 'next/image';
import { comingSoon as t, type ComingSoonPage } from '@/content/en/pages';
import { Button, ButtonGroup } from './Button';
import { IvyCorners } from './IvyCorners';
import { Wordmark } from './Wordmark';
import styles from './ComingSoon.module.css';

type ComingSoonProps = { page: ComingSoonPage };

export function ComingSoon({ page }: ComingSoonProps) {
  return (
    <main>
      <section className={styles.soon}>
        <IvyCorners eager />
        <div className={styles.inner}>
          <Wordmark size="soon" />
          <div>
            <span className={styles.label}>{t.label}</span>
          </div>
          <h1 className={styles.title}>{page.title}</h1>
          <p className={styles.message}>{page.message}</p>
          <Image
            className={`ink-img ${styles.art}`}
            src="/images/piping.png"
            alt=""
            width={517}
            height={822}
            sizes="100px"
          />
          <ButtonGroup center>
            <Button href={t.home.href}>{t.home.label}</Button>
            <Button href={t.contact.href} variant="line">
              {t.contact.label}
            </Button>
          </ButtonGroup>
        </div>
      </section>
    </main>
  );
}
