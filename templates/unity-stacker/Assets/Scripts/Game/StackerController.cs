using UnityEngine;
using UnityEngine.Events;

/// <summary>
/// One-tap stacker loop. Replace art/theme freely; keep the break points for ads.
/// Drop a Block prefab (SpriteRenderer + BoxCollider2D) into movingBlock.
/// </summary>
public class StackerController : MonoBehaviour
{
    [SerializeField] private Transform movingBlock;
    [SerializeField] private float startWidth = 2.4f;
    [SerializeField] private float moveRange = 2.2f;
    [SerializeField] private float baseSpeed = 2.2f;
    [SerializeField] private float speedStep = 0.08f;
    [SerializeField] private float perfectTolerance = 0.08f;
    [SerializeField] private Transform cameraTarget;
    [SerializeField] private float cameraLerp = 8f;

    [Header("Events")]
    public UnityEvent<int> onScoreChanged;
    public UnityEvent onGameOver;

    private float currentWidth;
    private float speed;
    private int score;
    private bool alive = true;
    private bool waitingForInput = true;
    private Vector3 lastStackCenter;
    private float lastStackWidth;

    private void Start()
    {
        ResetRound();
    }

    private void Update()
    {
        if (!alive || movingBlock == null) return;

        if (waitingForInput)
        {
            var x = Mathf.Sin(Time.time * speed) * moveRange;
            movingBlock.position = new Vector3(x, movingBlock.position.y, 0f);
        }

        if (WasTap() && waitingForInput)
        {
            DropBlock();
        }

        if (cameraTarget != null)
        {
            var desired = new Vector3(0f, lastStackCenter.y + 1.5f, cameraTarget.position.z);
            cameraTarget.position = Vector3.Lerp(
                cameraTarget.position,
                desired,
                Time.deltaTime * cameraLerp);
        }
    }

    private static bool WasTap()
    {
        if (Input.GetMouseButtonDown(0)) return true;
        return Input.touchCount > 0 && Input.GetTouch(0).phase == TouchPhase.Began;
    }

    private void DropBlock()
    {
        waitingForInput = false;

        var dropX = movingBlock.position.x;
        var offset = dropX - lastStackCenter.x;
        var overhang = Mathf.Abs(offset);

        if (overhang >= lastStackWidth)
        {
            Fail();
            return;
        }

        var newWidth = lastStackWidth - overhang;
        if (overhang <= perfectTolerance)
        {
            newWidth = lastStackWidth;
            dropX = lastStackCenter.x;
        }

        currentWidth = newWidth;
        movingBlock.localScale = new Vector3(currentWidth, movingBlock.localScale.y, 1f);
        movingBlock.position = new Vector3(dropX, movingBlock.position.y, 0f);

        lastStackCenter = movingBlock.position;
        lastStackWidth = currentWidth;
        score += 1;
        onScoreChanged?.Invoke(score);
        speed = baseSpeed + score * speedStep;

        // Next floating block sits one step higher.
        movingBlock.position = new Vector3(0f, lastStackCenter.y + 0.55f, 0f);
        movingBlock.localScale = new Vector3(currentWidth, movingBlock.localScale.y, 1f);
        waitingForInput = true;
    }

    private void Fail()
    {
        alive = false;
        waitingForInput = false;
        onGameOver?.Invoke();
        // Natural break for interstitial.
        if (MaxAdsBootstrap.Instance != null)
        {
            MaxAdsBootstrap.Instance.TryShowInterstitial("stacker_game_over");
        }
    }

    public void ContinueFromReward()
    {
        if (MaxAdsBootstrap.Instance == null)
        {
            Revive();
            return;
        }

        MaxAdsBootstrap.Instance.TryShowRewarded(success =>
        {
            if (success) Revive();
        }, "stacker_continue");
    }

    private void Revive()
    {
        alive = true;
        waitingForInput = true;
        movingBlock.position = new Vector3(0f, lastStackCenter.y + 0.55f, 0f);
        movingBlock.localScale = new Vector3(lastStackWidth, movingBlock.localScale.y, 1f);
        currentWidth = lastStackWidth;
    }

    public void ResetRound()
    {
        score = 0;
        speed = baseSpeed;
        currentWidth = startWidth;
        lastStackWidth = startWidth;
        lastStackCenter = new Vector3(0f, 0f, 0f);
        alive = true;
        waitingForInput = true;
        onScoreChanged?.Invoke(score);

        if (movingBlock != null)
        {
            movingBlock.localScale = new Vector3(startWidth, movingBlock.localScale.y, 1f);
            movingBlock.position = new Vector3(0f, 0.55f, 0f);
        }
    }
}
