export interface MaterialOption {
  id: string;
  name: string;
  priceDelta: number;
  finishType: string;
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  priceDelta: number;
  filterCss: string;
  bgTint: string;
}

export interface FurniturePiece {
  id: string;
  indexLabel: string;
  name: string;
  category: string;
  basePrice: number;
  materials: MaterialOption[];
  colors: ColorOption[];
}

export interface CartItem {
  key: string;
  pieceId: string;
  pieceName: string;
  materialId: string;
  materialName: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  unitPrice: number;
  quantity: number;
}

export function calculateConfiguredPrice(
  basePrice: number,
  materialDelta: number,
  colorDelta: number
): number {
  return Math.max(0, Math.round(basePrice + materialDelta + colorDelta));
}

export function formatUkrainianPrice(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${formatted}\u00A0₴`;
}

export function getShortestCarouselOffset(
  itemIndex: number,
  activeFloatIndex: number,
  totalItems: number
): number {
  let diff = itemIndex - activeFloatIndex;
  while (diff > totalItems / 2) diff -= totalItems;
  while (diff < -totalItems / 2) diff += totalItems;
  return diff;
}

export function addOrIncrementCartItem(
  cart: CartItem[],
  newItem: Omit<CartItem, 'key' | 'quantity'>
): CartItem[] {
  const key = `${newItem.pieceId}__${newItem.materialId}__${newItem.colorId}`;
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    return cart.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + 1 } : item
    );
  }
  return [...cart, { ...newItem, key, quantity: 1 }];
}

export function updateCartItemQuantity(
  cart: CartItem[],
  key: string,
  delta: number
): CartItem[] {
  return cart
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function calculateCartTotals(cart: CartItem[]): {
  totalCount: number;
  subtotal: number;
} {
  return cart.reduce(
    (acc, item) => ({
      totalCount: acc.totalCount + item.quantity,
      subtotal: acc.subtotal + item.unitPrice * item.quantity,
    }),
    { totalCount: 0, subtotal: 0 }
  );
}

export function validateCheckoutForm(input: {
  name: string;
  phone: string;
  city: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Вкажіть ім’я та прізвище (мінімум 2 символи).';
  }
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 9) {
    errors.phone = 'Введіть коректний номер телефону.';
  }
  if (!input.city.trim() || input.city.trim().length < 2) {
    errors.city = 'Вкажіть місто та адресу доставки.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
