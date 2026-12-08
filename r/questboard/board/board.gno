// Realm questboard provides a tavern-themed bounty board.
package board

import (
	"errors"
	"fmt"
	"std"
	"strings"
	"time"

	"gno.land/p/questboard/escrow"
	avl "gno.land/p/avl"
)

// Global state
var (
	bounties      *avl.Tree
	bountyCounter int64
	reputation    map[string]*Reputation
	stats         *Stats
)

// Reputation tracks user history
type Reputation struct {
	Posted       int
	Completed    int
	TotalEarned  int64
	TotalPaidOut int64
}

// Stats tracks global metrics
type Stats struct {
	TotalPosted   int
	TotalPaid     int
	TotalEarned   int64
	TotalEscrowed int64
}

func init() {
	bounties = avl.NewTree(cmpBountyID)
	reputation = make(map[string]*Reputation)
	stats = &Stats{}
}

func cmpBountyID(a, b interface{}) int {
	aid := a.(string)
	bid := b.(string)
	if aid < bid {
		return -1
	}
	if aid > bid {
		return 1
	}
	return 0
}

func nextID() string {
	bountyCounter++
	return fmt.Sprintf("b%d", bountyCounter)
}

func now() int64 {
	return time.Now().Unix()
}

func caller() string {
	return std.PrevRealm().Addr.String()
}

func getRep(addr string) *Reputation {
	if rep, exists := reputation[addr]; exists {
		return rep
	}
	rep := &Reputation{}
	reputation[addr] = rep
	return rep
}

func getBounty(id string) *escrow.Bounty {
	val, found := bounties.Get(id)
	if !found {
		return nil
	}
	return val.(*escrow.Bounty)
}

func putBounty(id string, b *escrow.Bounty) {
	bounties.Set(id, b)
}

// PostBounty creates and funds a new bounty.
func PostBounty(_ realm, title, description string, tags []string, claimDays, reviewDays int64) (string, error) {
	caller := caller()

	if err := escrow.ValidateTitle(title); err != nil {
		return "", err
	}
	if err := escrow.ValidateDescription(description); err != nil {
		return "", err
	}
	if err := escrow.ValidateTags(tags); err != nil {
		return "", err
	}
	if err := escrow.ValidateDeadlineDays(claimDays); err != nil {
		return "", err
	}
	if err := escrow.ValidateDeadlineDays(reviewDays); err != nil {
		return "", err
	}

	sent := std.GetOrigSend()
	if len(sent) == 0 {
		return "", errors.New("must send GNOT to fund bounty")
	}
	if len(sent) > 1 {
		return "", errors.New("only single-denom payments supported")
	}

	reward := sent[0].Amount
	if err := escrow.ValidateReward(reward); err != nil {
		return "", err
	}

	now := now()
	id := nextID()
	b := &escrow.Bounty{
		ID:            id,
		Poster:        caller,
		Title:         escrow.Sanitize(title),
		Description:   escrow.Sanitize(description),
		Reward:        reward,
		Status:        escrow.StatusOpen,
		CreatedAt:     now,
		ClaimDeadline: now + (claimDays * 86400),
		ReviewDeadline: now + (claimDays * 86400) + (reviewDays * 86400),
		Tags:          tags,
	}

	putBounty(id, b)

	rep := getRep(caller)
	rep.Posted++
	stats.TotalPosted++
	stats.TotalEscrowed += reward

	return id, nil
}

// Claim claims an open bounty.
func Claim(_ realm, id string) error {
	caller := caller()
	b := getBounty(id)
	if b == nil {
		return errors.New("bounty not found")
	}

	if err := escrow.CanClaim(b, caller, now()); err != nil {
		return err
	}

	if err := escrow.TransitionClaim(b, caller, now()); err != nil {
		return err
	}

	putBounty(id, b)
	return nil
}

// SubmitWork submits work for a claimed bounty.
func SubmitWork(_ realm, id, url, note string) error {
	caller := caller()
	b := getBounty(id)
	if b == nil {
		return errors.New("bounty not found")
	}

	if err := escrow.CanSubmit(b, caller, now()); err != nil {
		return err
	}

	if err := escrow.TransitionSubmit(b, caller, url, note, now()); err != nil {
		return err
	}

	putBounty(id, b)
	return nil
}

// Approve approves work and pays the worker.
func Approve(_ realm, id string) error {
	caller := caller()
	b := getBounty(id)
	if b == nil {
		return errors.New("bounty not found")
	}

	if err := escrow.CanApprove(b, caller); err != nil {
		return err
	}

	if err := escrow.TransitionApprove(b, caller); err != nil {
		return err
	}

	worker := b.Worker
	reward := b.Reward
	coin := std.Coin{"ugnot", reward}

	balance := std.GetBalance(std.CurrentRealm().Addr)
	if len(balance) == 0 || balance[0].Amount < reward {
		return errors.New("insufficient realm balance")
	}

	std.SendCoins(std.CurrentRealm().Addr, std.Address(worker), []std.Coin{coin})

	putBounty(id, b)

	stats.TotalPaid++
	stats.TotalEscrowed -= reward
	repPoster := getRep(caller)
	repPoster.TotalPaidOut += reward
	repWorker := getRep(worker)
	repWorker.Completed++
	repWorker.TotalEarned += reward

	return nil
}

// Reject rejects work and returns bounty to claimed state.
func Reject(_ realm, id, reason string) error {
	caller := caller()
	b := getBounty(id)
	if b == nil {
		return errors.New("bounty not found")
	}

	if err := escrow.CanReject(b, caller); err != nil {
		return err
	}

	if err := escrow.TransitionReject(b, caller, reason); err != nil {
		if err == escrow.ErrMaxRejectionsReached {
			b.Status = escrow.StatusOpen
			b.Worker = ""
			b.FirstClaimedAt = 0
			b.SubmissionURL = ""
			b.SubmissionNote = ""
			putBounty(id, b)
			return nil
		}
		return err
	}

	putBounty(id, b)
	return nil
}

// Cancel cancels an open bounty and refunds the poster.
func Cancel(_ realm, id string) error {
	caller := caller()
	b := getBounty(id)
	if b == nil {
		return errors.New("bounty not found")
	}

	if err := escrow.CanCancel(b, caller); err != nil {
		return err
	}

	if err := escrow.TransitionCancel(b, caller); err != nil {
		return err
	}

	reward := b.Reward
	coin := std.Coin{"ugnot", reward}
	std.SendCoins(std.CurrentRealm().Addr, std.Address(caller), []std.Coin{coin})

	putBounty(id, b)

	stats.TotalEscrowed -= reward

	return nil
}

// Release allows a worker to voluntarily release a claimed bounty.
func Release(_ realm, id string) error {
	caller := caller()
	b := getBounty(id)
	if b == nil {
		return errors.New("bounty not found")
	}

	if b.Status != escrow.StatusClaimed && b.Status != escrow.StatusSubmitted {
		return errors.New("invalid status")
	}
	if b.Worker != caller {
		return errors.New("only worker can release")
	}

	b.Status = escrow.StatusOpen
	b.Worker = ""
	b.FirstClaimedAt = 0
	b.SubmissionURL = ""
	b.SubmissionNote = ""

	putBounty(id, b)
	return nil
}

// Read functions

// GetBounty returns bounty details.
func GetBounty(id string) *escrow.Bounty {
	return getBounty(id)
}

// ListOpen returns all open bounties.
func ListOpen(limit int) []*escrow.Bounty {
	if limit <= 0 || limit > 100 {
		limit = 20
	}

	var result []*escrow.Bounty
	bounties.Iterate("", "", func(key string, value interface{}) bool {
		b := value.(*escrow.Bounty)
		if b.Status == escrow.StatusOpen {
			result = append(result, b)
		}
		return len(result) < limit
	})
	return result
}

// Profile returns a user's reputation and their bounties.
func Profile(addr string) (map[string]interface{}, error) {
	rep := getRep(addr)
	var posted, completed []*escrow.Bounty
	bounties.Iterate("", "", func(key string, value interface{}) bool {
		b := value.(*escrow.Bounty)
		if b.Poster == addr {
			posted = append(posted, b)
		}
		if b.Worker == addr && (b.Status == escrow.StatusPaid || b.Status == escrow.StatusSubmitted) {
			completed = append(completed, b)
		}
		return true
	})

	return map[string]interface{}{
		"address":      addr,
		"posted":       rep.Posted,
		"completed":    rep.Completed,
		"earned":       rep.TotalEarned,
		"paidout":      rep.TotalPaidOut,
		"postedBounties": posted,
		"completedBounties": completed,
	}, nil
}

// Render provides the web UI
func Render(path string) string {
	parts := strings.Split(strings.TrimPrefix(path, "/"), "/")
	if len(parts) == 0 || parts[0] == "" {
		return renderHome()
	}

	switch parts[0] {
	case "bounty":
		if len(parts) > 1 {
			return renderBountyDetail(parts[1])
		}
	case "open":
		return renderOpenBounties()
	case "completed":
		return renderCompleted()
	case "help":
		return renderHelp()
	}

	return "# 404 Not Found\n\nPath not found: " + path
}

func renderHome() string {
	out := `# 🍺 Questboard

A tavern-themed bounty board on-chain.

## 📊 Stats

`
	out += fmt.Sprintf("- **Open Bounties**: %d\n", countByStatus(escrow.StatusOpen))
	out += fmt.Sprintf("- **Completed**: %d\n", countByStatus(escrow.StatusPaid))
	out += fmt.Sprintf("- **Total Escrowed**: %.6f GNOT\n\n", float64(stats.TotalEscrowed)/1_000_000)

	out += "## 🎯 Open Bounties\n\n"
	open := ListOpen(10)
	if len(open) == 0 {
		out += "No open bounties yet.\n\n"
	} else {
		out += "| Title | Reward | Status |\n"
		out += "|-------|--------|--------|\n"
		for _, b := range open {
			reward := float64(b.Reward) / 1_000_000
			out += fmt.Sprintf("| %s | %.3f GNOT | %s |\n", b.Title, reward, b.Status.String())
		}
	}

	return out
}

func renderBountyDetail(id string) string {
	b := getBounty(id)
	if b == nil {
		return "# 404\n\nBounty not found"
	}

	out := "# " + b.Title + "\n\n"
	out += fmt.Sprintf("**Status**: %s\n\n", b.Status.String())
	out += fmt.Sprintf("**Reward**: %.3f GNOT\n\n", float64(b.Reward)/1_000_000)
	out += fmt.Sprintf("**Posted by**: %s\n\n", b.Poster)

	if b.Worker != "" {
		out += fmt.Sprintf("**Worker**: %s\n\n", b.Worker)
	}

	out += "## Description\n\n"
	out += b.Description + "\n\n"

	if b.SubmissionURL != "" {
		out += fmt.Sprintf("**Submission**: [Link](%s)\n\n", b.SubmissionURL)
	}

	return out
}

func renderOpenBounties() string {
	out := "# Open Bounties\n\n"
	open := ListOpen(100)
	if len(open) == 0 {
		out += "No open bounties.\n"
	} else {
		for _, b := range open {
			reward := float64(b.Reward) / 1_000_000
			out += fmt.Sprintf("- %s - %.3f GNOT\n", b.Title, reward)
		}
	}
	return out
}

func renderCompleted() string {
	out := "# Completed Bounties\n\n"
	var completed []*escrow.Bounty
	bounties.Iterate("", "", func(key string, value interface{}) bool {
		b := value.(*escrow.Bounty)
		if b.Status == escrow.StatusPaid {
			completed = append(completed, b)
		}
		return true
	})

	if len(completed) == 0 {
		out += "No completed bounties yet.\n"
	} else {
		for _, b := range completed {
			reward := float64(b.Reward) / 1_000_000
			out += fmt.Sprintf("- %s - %.3f GNOT ✅\n", b.Title, reward)
		}
	}
	return out
}

func renderHelp() string {
	return `# Help & Usage

## How to Post a Bounty

\`\`\`
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="PostBounty" \
  -args "Title" -args "Description" \
  -args "tag1,tag2" -args "7" -args "14" \
  -send="5000000ugnot" mykey
\`\`\`

## How to Claim

\`\`\`
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="Claim" -args "b1" mykey
\`\`\`

## How to Submit Work

\`\`\`
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="SubmitWork" -args "b1" \
  -args "https://github.com/pr/link" \
  -args "Completed!" mykey
\`\`\`

## How to Approve

\`\`\`
gnokey maketx call -pkgpath="gno.land/r/questboard/board" \
  -func="Approve" -args "b1" mykey
\`\`\`
`
}

func countByStatus(s escrow.Status) int {
	count := 0
	bounties.Iterate("", "", func(key string, value interface{}) bool {
		b := value.(*escrow.Bounty)
		if b.Status == s {
			count++
		}
		return true
	})
	return count
}
