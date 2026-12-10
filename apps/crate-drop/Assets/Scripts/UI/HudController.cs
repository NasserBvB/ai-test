using UnityEngine;
using UnityEngine.UI;

public class HudController : MonoBehaviour
{
    [SerializeField] private Text scoreText;
    [SerializeField] private Text gameOverTitle;
    [SerializeField] private Text continueButtonLabel;
    [SerializeField] private Text restartButtonLabel;
    [SerializeField] private GameObject gameOverPanel;
    [SerializeField] private StackerController stacker;

    private void OnEnable()
    {
        if (stacker != null)
        {
            stacker.onScoreChanged.AddListener(SetScore);
            stacker.onGameOver.AddListener(ShowGameOver);
        }

        if (ProductConfigService.Instance != null)
        {
            ProductConfigService.Instance.OnConfigReady += ApplyCopy;
        }
        if (ProductConfigService.Config != null)
        {
            ApplyCopy(ProductConfigService.Config);
        }
    }

    private void OnDisable()
    {
        if (stacker != null)
        {
            stacker.onScoreChanged.RemoveListener(SetScore);
            stacker.onGameOver.RemoveListener(ShowGameOver);
        }

        if (ProductConfigService.Instance != null)
        {
            ProductConfigService.Instance.OnConfigReady -= ApplyCopy;
        }
    }

    private void ApplyCopy(ProductConfig config)
    {
        if (config?.copy == null) return;
        if (gameOverTitle != null) gameOverTitle.text = config.copy.gameOver;
        if (continueButtonLabel != null) continueButtonLabel.text = config.copy.continueLabel;
        if (restartButtonLabel != null) restartButtonLabel.text = config.copy.restart;
        ThemeColors.ApplyToText(scoreText, config.theme?.colors?.text);
        ThemeColors.ApplyToText(gameOverTitle, config.theme?.colors?.warning);
    }

    private void SetScore(int score)
    {
        if (scoreText != null) scoreText.text = score.ToString();
    }

    private void ShowGameOver()
    {
        if (gameOverPanel != null) gameOverPanel.SetActive(true);
    }

    public void OnContinuePressed()
    {
        if (gameOverPanel != null) gameOverPanel.SetActive(false);
        stacker?.ContinueFromReward();
    }

    public void OnRestartPressed()
    {
        if (gameOverPanel != null) gameOverPanel.SetActive(false);
        stacker?.ResetRound();
    }
}
