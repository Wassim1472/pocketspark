import { Coffee, Utensils, Car, ShoppingBasket, ShoppingBag, Gamepad2, Sandwich, Bike, Fuel, ParkingCircle, TrainFront, Droplets, Wrench, Milestone, Shirt, Laptop, Sparkles, Scissors, House, Gift, BookOpen, Dumbbell, Pill, Stethoscope, Trophy, Clapperboard, Music, Ticket, Tv, Palette, Wifi, Zap, WashingMachine, Pencil, PawPrint, Heart, CircleEllipsis, Croissant, GlassWater, Truck, type LucideIcon } from 'lucide-react';
export type Category = { name: string; group: string; icon: LucideIcon; tone: string };
const groups: [string, string, [string, LucideIcon][]][] = [
 ['Food & Drink', 'warm', [['Coffee & Cafe', Coffee], ['Fast Food', Sandwich], ['Restaurant', Utensils], ['Delivery', Truck], ['Snacks & Drinks', GlassWater], ['Groceries', ShoppingBasket], ['Bakery', Croissant], ['Juice & Smoothies', GlassWater]]],
 ['Transport & Auto', 'cool', [['Ride-Hailing (Uber/Taxi)', Car], ['Fuel/Gas', Fuel], ['Parking', ParkingCircle], ['Public Transit', TrainFront], ['Car Wash', Droplets], ['Car Maintenance', Wrench], ['Tolls', Milestone]]],
 ['Shopping & Lifestyle', 'rose', [['Clothing & Shoes', Shirt], ['Electronics', Laptop], ['Skincare & Cosmetics', Sparkles], ['Barber/Salon', Scissors], ['Home & Decor', House], ['Gifts', Gift], ['Books', BookOpen]]],
 ['Health & Fitness', 'mint', [['Gym & Supplements', Dumbbell], ['Pharmacy & Meds', Pill], ['Doctor/Dental', Stethoscope], ['Sports Gear', Trophy]]],
 ['Entertainment & Social', 'lilac', [['Movies & Cinema', Clapperboard], ['Gaming', Gamepad2], ['Nightlife & Shisha', Music], ['Events & Concerts', Ticket], ['Streaming/Subscriptions', Tv], ['Hobbies', Palette]]],
 ['Bills & Essentials', 'cool', [['Mobile Data/Internet', Wifi], ['Utilities', Zap], ['Laundry/Dry Clean', WashingMachine], ['Stationery', Pencil], ['Pet Supplies', PawPrint], ['Charity/Tip', Heart], ['Miscellaneous', CircleEllipsis]]],
];
export const categories: Category[] = groups.flatMap(([group, tone, entries]) => entries.map(([name, icon]) => ({ name, group, tone, icon })));
export const quickCategories: Category[] = [
 { name: 'Coffee & Cafe', group: 'Food & Drink', icon: Coffee, tone: 'warm' },
 { name: 'Restaurant', group: 'Food & Drink', icon: Utensils, tone: 'warm' },
 { name: 'Ride-Hailing (Uber/Taxi)', group: 'Transport & Auto', icon: Car, tone: 'cool' },
 { name: 'Groceries', group: 'Food & Drink', icon: ShoppingBasket, tone: 'mint' },
 { name: 'Clothing & Shoes', group: 'Shopping & Lifestyle', icon: ShoppingBag, tone: 'rose' },
 { name: 'Gaming', group: 'Entertainment & Social', icon: Gamepad2, tone: 'lilac' },
];
export const quickLabels = ['Coffee', 'Food & dining', 'Transport', 'Groceries', 'Shopping', 'Fun'];
export function categoryFor(name: string): Category { return categories.find(c => c.name === name) ?? { name, group: 'Custom', icon: Bike, tone: 'mint' }; }
