# Dropdown Component

Универсальный компонент выпадающего списка, заменяющий стандартные `<select>` элементы.

## Использование

```tsx
import Dropdown from '@/app/components/Dropdown'

// Простой пример
<Dropdown
  value={selectedValue}
  onChange={(value) => setSelectedValue(value)}
  options={[
    { value: '1', label: 'Вариант 1' },
    { value: '2', label: 'Вариант 2' },
    { value: '3', label: 'Вариант 3' }
  ]}
/>

// С placeholder и required
<Dropdown
  value={selectedValue}
  onChange={(value) => setSelectedValue(value)}
  options={options}
  placeholder="Выберите опцию"
  required
/>

// С дополнительными классами
<Dropdown
  value={selectedValue}
  onChange={(value) => setSelectedValue(value)}
  options={options}
  className="min-w-[200px]"
/>
```

## Props

| Prop | Тип | Обязательный | Описание |
|------|-----|--------------|----------|
| `value` | `string` | Да | Текущее выбранное значение |
| `onChange` | `(value: string) => void` | Да | Callback при изменении значения |
| `options` | `DropdownOption[]` | Да | Массив опций для выбора |
| `placeholder` | `string` | Нет | Текст placeholder (по умолчанию: "Выберите опцию") |
| `className` | `string` | Нет | Дополнительные CSS классы |
| `disabled` | `boolean` | Нет | Отключить dropdown |
| `required` | `boolean` | Нет | Обязательное поле для валидации формы |

### DropdownOption

```typescript
interface DropdownOption {
  value: string
  label: string
}
```

## Особенности

- ✅ Автоматическое закрытие при клике вне компонента
- ✅ Поддержка required для валидации форм
- ✅ Анимация открытия/закрытия
- ✅ Адаптивный дизайн
- ✅ Keyboard-friendly (можно улучшить в будущем)
- ✅ Поддержка disabled состояния
- ✅ Выделение выбранной опции синим цветом
- ✅ Скролл для длинных списков (max-height: 240px)

## Стилизация

Компонент использует те же стили, что и другие input элементы в проекте:
- Фон: `#F7F8FC`
- Граница: `#EEF0F8`
- Hover граница: `#334155/40`
- Выбранный элемент: синий фон (`bg-blue-50`) и текст (`text-blue-700`)

## Замененные select элементы

Компонент был создан для замены стандартных `<select>` элементов по всему проекту:
- ✅ app/register/student/page.tsx
- ✅ app/register/teacher/page.tsx
- ✅ app/admin/grades/page.tsx
- ✅ app/admin/schedule/page.tsx
- ✅ app/admin/library/page.tsx
- ✅ app/admin/achievements/page.tsx
- ✅ app/admin/student-management/page.tsx
- ✅ app/components/DashboardWorkspace.tsx

## Будущие улучшения

- [ ] Поддержка клавиатурной навигации (стрелки вверх/вниз)
- [ ] Поиск в списке опций
- [ ] Множественный выбор (multiselect)
- [ ] Группировка опций
- [ ] Кастомные иконки для опций
- [ ] Виртуальный скролл для очень длинных списков
