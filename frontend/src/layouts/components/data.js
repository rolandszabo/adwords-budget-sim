import {
  LuHouse,
  LuHistory,
} from 'react-icons/lu';
export const menuItems = [{
  key: 'Navigation',
  label: 'Navigation',
  isTitle: true
}, {
  key: 'home',
  label: 'Home',
  icon: LuHouse,
  url: '/'
}, {
  key: 'budget-history',
  label: 'Budget History',
  icon: LuHistory,
  url: '/budget-history'
}];
export const horizontalMenuItems = menuItems;