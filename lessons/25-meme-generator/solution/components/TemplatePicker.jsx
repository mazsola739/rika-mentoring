function TemplatePicker({ templates, selected, onPick }) {
  return (
    <div className="meme__templates">
      {templates.map((template) => (
        <button
          key={template.id}
          type="button"
          className={template.url === selected ? 'meme__thumb is-active' : 'meme__thumb'}
          aria-label={template.name}
          aria-pressed={template.url === selected}
          onClick={() => onPick(template.url)}
        >
          <img src={template.url} alt="" />
        </button>
      ))}
    </div>
  )
}

export default TemplatePicker
