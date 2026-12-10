using UnityEngine;

public static class ThemeColors
{
    public static Color Parse(string hex, Color fallback)
    {
        if (string.IsNullOrWhiteSpace(hex)) return fallback;
        return ColorUtility.TryParseHtmlString(hex, out var color) ? color : fallback;
    }

    public static void ApplyToCamera(Camera camera, ProductConfig config)
    {
        if (camera == null || config?.theme?.colors == null) return;
        camera.backgroundColor = Parse(config.theme.colors.background, camera.backgroundColor);
    }

    public static void ApplyToText(UnityEngine.UI.Text text, string hex)
    {
        if (text == null) return;
        text.color = Parse(hex, text.color);
    }
}
