export default function SectionCard({ icon: Icon, title, description, action, children }) {
  return (
    <section className="adm-card">
      <div className="adm-card__head">
        <div className="adm-card__head-left">
          {Icon && (
            <div className="adm-card__icon">
              <Icon size={20} />
            </div>
          )}
          <div>
            <h3 className="adm-card__title">{title}</h3>
            {description && <p className="adm-card__desc">{description}</p>}
          </div>
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="adm-stack">{children}</div>
    </section>
  );
}
