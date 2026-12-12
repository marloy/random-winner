import { useRef, useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { setParticipants } from "../../slices/wheelSlice";
import Icon from "../../ui/Icon";
import styles from "./Participants.module.css";

const example = [
  "Анна Соколова", "Максим Орлов", "Дарья Волкова", "Илья Миронов",
  "Вера Лебедева", "Артём Белов", "Олег Смирнов", "Елена Морозова",
];

export default function ParticipantsScreen({ initialNames }: { initialNames: string[] }) {
  const dispatch = useDispatch();
  const input = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(() => initialNames.join("\n"));
  const [invalid, setInvalid] = useState(false);
  const names = value.split(/\r?\n/).map(line => line.trim().replace(/\s+/g, " ")).filter(Boolean);
  const canResumeLast = initialNames.length === 1;
  const hasDuplicates = new Set(names.map(name => name.toLowerCase())).size < names.length;
  const hint = hasDuplicates
    ? "Одинаковые имена выбывают вместе. Для тёзок укажите класс или номер."
    : canResumeLast && names.length === 1
      ? "Можно наградить последнего участника или добавить ещё имена."
      : "Каждое имя с новой строки. Победители выбывают.";
  const error = canResumeLast ? "Добавьте участника" : "Добавьте хотя бы двух участников";

  function change(text: string) {
    setValue(text);
    setInvalid(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (names.length < (canResumeLast ? 1 : 2)) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    dispatch(setParticipants(names));
  }

  return (
    <main className={styles.setup}>
      <div className={styles.title}>
        <p>Рождественская ярмарка</p>
        <h1>Розыгрыш призов</h1>
      </div>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.caption}>
          <label htmlFor="participants">
            Кто участвует?
            <span className="count">{names.length}</span>
          </label>
          <button type="button" className={styles.example} onClick={() => {
            change(value ? "" : example.join("\n"));
            input.current?.focus();
          }}>
            <Icon name={value ? "clear" : "list"} size={17} />
            {value ? "Очистить" : "Пример"}
          </button>
        </div>
        <textarea id="participants" ref={input} value={value}
          onChange={event => change(event.target.value)} aria-invalid={invalid}
          spellCheck={false} aria-describedby="hint"
          placeholder={example.slice(0, 3).join("\n")} />
        <p id="hint" role="status" className={styles.hint}>
          {invalid ? error : hint}
        </p>
        <button type="submit" className="primary">
          К барабану <Icon name="arrow" size={22} />
        </button>
      </form>
    </main>
  );
}
