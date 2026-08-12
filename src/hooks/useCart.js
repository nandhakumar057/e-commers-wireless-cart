import { useSelector, useDispatch } from 'react-redux';
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  clearCart,
  toggleCartDrawer,
  setCartDrawerOpen,
} from '../store/slices/cartSlice';

export const useCart = () => {
  const dispatch = useDispatch();
  const cartState = useSelector((state) => state.cart);

  return {
    ...cartState,
    itemCount: cartState.items.reduce((acc, item) => acc + item.quantity, 0),
    addItem: (product, quantity) => dispatch(addToCart({ product, quantity })),
    removeItem: (productId) => dispatch(removeFromCart(productId)),
    updateQty: (productId, quantity) => dispatch(updateQuantity({ productId, quantity })),
    applyCouponCode: (coupon) => dispatch(applyCoupon(coupon)),
    removeCouponCode: () => dispatch(removeCoupon()),
    clearAll: () => dispatch(clearCart()),
    toggleDrawer: () => dispatch(toggleCartDrawer()),
    setDrawerOpen: (isOpen) => dispatch(setCartDrawerOpen(isOpen)),
  };
};
