const items: string[] = ['one', 'two'];

export const view = (
  <ul class="list">
    {items.map((item) => (
      <li>{item}</li>
    ))}
  </ul>
);
