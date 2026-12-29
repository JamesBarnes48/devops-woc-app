export const getGreeting = (date: Date) => {
    const hours = date.getHours();
    if (hours < 12) {
        return "Good morning";
    }
    if (hours < 18) {
        return "Good afternoon";
    }
    return "Good evening";
}

export const getDisplayMessage = () => {
    const date = new Date();
    const greeting = getGreeting(date);

    return `${greeting}, the time is ${date.toLocaleTimeString()}`;
}