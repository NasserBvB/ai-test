using UnityEngine;
using UnityEngine.UI;

public class HudController : MonoBehaviour
{
    [SerializeField] private Text scoreText;
    [SerializeField] private GameObject gameOverPanel;
    [SerializeField] private StackerController stacker;

    private void OnEnable()
    {
        if (stacker == null) return;
        stacker.onScoreChanged.AddListener(SetScore);
        stacker.onGameOver.AddListener(ShowGameOver);
    }

    private void OnDisable()
    {
        if (stacker == null) return;
        stacker.onScoreChanged.RemoveListener(SetScore);
        stacker.onGameOver.RemoveListener(ShowGameOver);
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
