export function openProfile(navigation, userId) {
  if (!navigation || !userId) return;

  const rootNavigation = navigation.getParent()?.getParent();
  const targetNavigation = rootNavigation || navigation;
  const navigateMethod =
    typeof targetNavigation.push === "function"
      ? targetNavigation.push.bind(targetNavigation)
      : targetNavigation.navigate.bind(targetNavigation);

  navigateMethod("Profile", { userId });
}