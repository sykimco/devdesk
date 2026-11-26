import styles from "../NewProjectPage.module.css";

type Props = {
  number: number;
  id: string;
  title: string;
  description: string;
};

function SectionHeading({ number, id, title, description }: Props) {
  return (
    <header className={styles.sectionHeading}>
      <span className={styles.sectionNumber}>{number}</span>
      <div>
        <h2 id={id}>{title}</h2>
        <p>{description}</p>
      </div>
    </header>
  );
}

export default SectionHeading;
