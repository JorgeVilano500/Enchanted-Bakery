import Image from 'next/image';
import styles from './IvyCorners.module.css';

type IvyCornersProps = { eager?: boolean };

/** Decorative ivy vines from the business card, pinned to the parent section's corners. */
export function IvyCorners({ eager = false }: IvyCornersProps) {
  const loading = eager ? 'eager' : 'lazy';
  return (
    <>
      <Image
        className={styles.tl}
        src="/images/ivy-tl.png"
        alt=""
        width={512}
        height={460}
        sizes="(max-width: 600px) 120px, (max-width: 1400px) 20vw, 280px"
        loading={loading}
      />
      <Image
        className={styles.br}
        src="/images/ivy-br.png"
        alt=""
        width={563}
        height={496}
        sizes="(max-width: 590px) 130px, (max-width: 1364px) 22vw, 300px"
        loading={loading}
      />
    </>
  );
}
