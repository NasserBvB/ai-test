using UnityEngine;
using UnityEngine.Events;

/// <summary>
/// One-tap stacker loop. Tunables come from distant product JSON.
/// </summary>
public class StackerController : MonoBehaviour
{
    [SerializeField] private Transform movingBlock;
    [SerializeField] private Transform cameraTarget;

    [Header("Events")]
    public UnityEvent<int> onScoreChanged;
    public UnityEvent onGameOver;

    private float startWidth = 2.4f;
    private float moveRange = 2.2f;
    private float baseSpeed = 2.2f;
    private float speedStep = 0.08f;
    private float perfectTolerance = 0.08f;
    private float blockStepY = 0.55f;
    private float cameraOffsetY = 1.5f;
    private float cameraLerp = 8f;

    private float currentWidth;
    private float speed;
    private int score;
    private bool alive = true;
    private bool waitingForInput = true;
    private Vector3 lastStackCenter;
    private float lastStackWidth;
    private bool configBound;

    private void OnEnable()
    {
        if (ProductConfigService.Instance != null)
        {
            ProductConfigService.Instance.OnConfigReady += ApplyConfig;
        }
        if (ProductConfigService.Config != null)
        {
            ApplyConfig(ProductConfigService.Config);
        }
    }

    private void OnDisable()
    {
        if (ProductConfigService.Instance != null)
        {
            ProductConfigService.Instance.OnConfigReady -= ApplyConfig;
        }
    }

    private void Start()
    {
        if (!configBound) ResetRound();
    }

    private void ApplyConfig(ProductConfig config)
    {
        if (config?.game == null) return;
        startWidth = config.game.startWidth;
        moveRange = config.game.moveRange;
        baseSpeed = config.game.baseSpeed;
        speedStep = config.game.speedStep;
        perfectTolerance = config.game.perfectTolerance;
        blockStepY = config.game.blockStepY;
        cameraOffsetY = config.game.cameraOffsetY;
        cameraLerp = config.game.cameraLerp;
        configBound = true;
        ThemeColors.ApplyToCamera(Camera.main, config);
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
            var desired = new Vector3(0f, lastStackCenter.y + cameraOffsetY, cameraTarget.position.z);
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

        movingBlock.position = new Vector3(0f, lastStackCenter.y + blockStepY, 0f);
        movingBlock.localScale = new Vector3(currentWidth, movingBlock.localScale.y, 1f);
        waitingForInput = true;
    }

    private void Fail()
    {
        alive = false;
        waitingForInput = false;
        onGameOver?.Invoke();
        if (MaxAdsBootstrap.Instance != null)
        {
            var placement = ProductConfigService.Config?.ads?.placements?.interstitialOnGameOver
                ?? "stacker_game_over";
            MaxAdsBootstrap.Instance.TryShowInterstitial(placement);
        }
    }

    public void ContinueFromReward()
    {
        if (MaxAdsBootstrap.Instance == null)
        {
            Revive();
            return;
        }

        var placement = ProductConfigService.Config?.ads?.placements?.rewardedContinue
            ?? "stacker_continue";
        MaxAdsBootstrap.Instance.TryShowRewarded(success =>
        {
            if (success) Revive();
        }, placement);
    }

    private void Revive()
    {
        alive = true;
        waitingForInput = true;
        movingBlock.position = new Vector3(0f, lastStackCenter.y + blockStepY, 0f);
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
            movingBlock.position = new Vector3(0f, blockStepY, 0f);
        }
    }
}
