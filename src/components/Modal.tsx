import { useEffect, useRef, type ReactNode } from "react";
import Icon from "./Icon";

export default function Modal({
  title,
  children,
  onClose,
  className = "",
}: {
  title: string;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
    >
      <div className="window-bar">
        <span>Batalha Naval / {title.toLowerCase()}</span>
        {onClose && (
          <button className="icon-button" onClick={onClose} aria-label="Fechar">
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      <div className="modal-content">{children}</div>
    </dialog>
  );
}
